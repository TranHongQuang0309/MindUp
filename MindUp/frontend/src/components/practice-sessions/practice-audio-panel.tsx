"use client";

import { FileAudio, Mic, Square, Upload, WandSparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api/client";
import { audioRecordingApi } from "@/lib/practice-sessions/audio-recording-api";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { AudioRecording, PracticeSession } from "@/lib/practice-sessions/types";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const formatDuration = (value: number | string | null) => {
  const seconds = Number(value ?? 0);
  if (!Number.isFinite(seconds) || seconds <= 0) return "Chưa rõ thời lượng";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function PracticeAudioPanel({
  session,
  draftDirty,
  onSessionChange,
  onConflict,
  onInsertTranscript,
  onVersionsChanged,
}: {
  session: PracticeSession;
  draftDirty: boolean;
  onSessionChange: (session: PracticeSession) => void;
  onConflict: () => Promise<void>;
  onInsertTranscript: (text: string, mode: "append" | "replace") => void;
  onVersionsChanged: () => void;
}) {
  const { pushToast } = useToast();
  const [recordings, setRecordings] = useState<AudioRecording[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [busyId, setBusyId] = useState<number | "upload" | null>(null);
  const [loadingRecordings, setLoadingRecordings] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const upsert = useCallback((recordingItem: AudioRecording) => {
    setRecordings((items) => {
      const exists = items.some((item) => item.id === recordingItem.id);
      return exists ? items.map((item) => item.id === recordingItem.id ? {
        ...item,
        ...recordingItem,
        referenced_by_versions: recordingItem.referenced_by_versions ?? item.referenced_by_versions,
      } : item) : [recordingItem, ...items];
    });
  }, []);

  const loadRecordings = useCallback(async () => {
    try {
      const response = await audioRecordingApi.list(session.id);
      setRecordings(response.data);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Không thể tải danh sách bản ghi.");
    } finally {
      setLoadingRecordings(false);
    }
  }, [session.id]);

  useEffect(() => {
    let active = true;

    audioRecordingApi.list(session.id).then((response) => {
      if (active) setRecordings(response.data);
    }).catch((requestError) => {
      if (active) {
        setError(requestError instanceof ApiError ? requestError.message : "Không thể tải danh sách bản ghi.");
      }
    }).finally(() => {
      if (active) setLoadingRecordings(false);
    });

    return () => { active = false; };
  }, [session.id]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, [previewUrl]);

  useEffect(() => {
    if (!recording) return;
    const interval = window.setInterval(() => setRecordedSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [recording]);

  useEffect(() => {
    const activeItems = recordings.filter((item) => item.requested_at && ["pending", "processing"].includes(item.transcription_status));
    if (activeItems.length === 0) return;
    let active = true;
    const poll = async () => {
      const responses = await Promise.allSettled(activeItems.map((item) => audioRecordingApi.getTranscription(session.id, item.id)));
      if (!active) return;
      responses.forEach((response) => { if (response.status === "fulfilled") upsert(response.value.data); });
    };
    const interval = window.setInterval(() => { void poll(); }, 2500);
    return () => { active = false; window.clearInterval(interval); };
  }, [recordings, session.id, upsert]);

  function prepareFile(file: File) {
    setError(null);
    if (file.size > MAX_FILE_SIZE) {
      setError("Tệp âm thanh không được vượt quá 25 MB.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function startRecording() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Trình duyệt này chưa hỗ trợ ghi âm. Bạn vẫn có thể chọn một tệp âm thanh.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        prepareFile(new File([blob], `mindup-${Date.now()}.webm`, { type: mime }));
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };
      setRecordedSeconds(0);
      setRecording(true);
      recorder.start();
    } catch {
      setError("MindUp chưa thể dùng micro. Hãy cấp quyền hoặc chọn tệp âm thanh từ thiết bị.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setRecording(false);
  }

  async function uploadFile() {
    if (!pendingFile || busyId) return;
    setBusyId("upload");
    setError(null);
    try {
      const response = await audioRecordingApi.upload(session.id, pendingFile);
      upsert(response.data);
      setPendingFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      pushToast("Bản ghi đã được tải lên.");
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.errors.audio?.[0] ?? requestError.message : "Không thể tải bản ghi lên.");
    } finally {
      setBusyId(null);
    }
  }

  async function selectRecording(recordingId: number | null) {
    setBusyId(recordingId ?? 0);
    setError(null);
    try {
      const response = await practiceSessionApi.save(session.id, {
        revision: session.revision,
        current_recording_id: recordingId,
      });
      onSessionChange(response.data);
      onVersionsChanged();
      await loadRecordings();
      pushToast(recordingId ? "Đã dùng bản ghi và lưu thành phiên bản mới." : "Đã bỏ bản ghi khỏi bài hiện tại và lưu phiên bản mới.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await onConflict();
      else setError(requestError instanceof ApiError ? requestError.message : "Không thể thay đổi bản ghi đang dùng.");
    } finally {
      setBusyId(null);
    }
  }

  async function requestTranscript(recordingId: number) {
    setBusyId(recordingId);
    setError(null);
    try {
      const response = await audioRecordingApi.requestTranscription(session.id, recordingId);
      upsert(response.data);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Không thể yêu cầu chuyển thành văn bản.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
        <h2 className="font-display text-3xl font-semibold text-ink">Thu lại điều bạn muốn nói</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">Bạn có thể ghi âm ngay hoặc chọn tệp có sẵn. Bài viết và bản ghi luôn có thể dùng cùng nhau.</p>
        {error && <div className="mt-4"><Banner tone="error">{error}</Banner></div>}

        <div className="mt-5 flex flex-wrap gap-3">
          {recording ? (
            <Button variant="destructive" icon={<Square className="size-4" />} onClick={stopRecording}>Dừng ghi · {recordedSeconds}s</Button>
          ) : (
            <Button variant="primary" icon={<Mic className="size-4" />} onClick={() => { void startRecording(); }}>Ghi âm</Button>
          )}
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-bold text-ink hover:bg-warm">
            <FileAudio className="size-4" /> Chọn tệp
            <input type="file" accept="audio/*,video/webm,video/mp4" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) prepareFile(file); event.target.value = ""; }} />
          </label>
        </div>

        {pendingFile && previewUrl && (
          <div className="mt-5 rounded-2xl border border-brand-border bg-brand-soft p-4">
            <p className="text-sm font-bold text-ink">{pendingFile.name}</p>
            <p className="mt-1 text-xs text-ink-muted">{formatSize(pendingFile.size)} · chưa tải lên</p>
            <audio controls preload="metadata" src={previewUrl} className="mt-3 w-full" />
            <div className="mt-3 flex justify-end"><Button icon={<Upload className="size-4" />} loading={busyId === "upload"} onClick={() => { void uploadFile(); }}>Tải bản ghi lên</Button></div>
          </div>
        )}
      </div>

      {draftDirty && <Banner tone="info">Nếu thay đổi bản ghi lúc này, phiên bản mới sẽ dùng phần bài viết đã lưu gần nhất. Bản đang soạn vẫn được giữ.</Banner>}

      <div className="space-y-3">
        {loadingRecordings ? (
          <div className="rounded-3xl border border-line bg-subtle p-8 text-center text-sm text-ink-muted" aria-busy="true">Đang tải các bản ghi của phiên…</div>
        ) : recordings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line-strong bg-subtle p-8 text-center text-sm text-ink-muted">Các bản ghi bạn vừa tải lên sẽ xuất hiện ở đây.</div>
        ) : recordings.map((item) => {
          const selected = session.argument?.current_recording_id === item.id;
          const transcribing = item.requested_at && ["pending", "processing"].includes(item.transcription_status);
          const versionNumbers = item.referenced_by_versions?.map((version) => version.version_number) ?? [];
          const usageLabel = selected
            ? "Đang dùng trong bài hiện tại"
            : versionNumbers.length > 0
              ? `Đã lưu trong ${versionNumbers.map((number) => `Bản ${number}`).join(", ")}`
              : "Chưa dùng";
          return (
            <article key={item.id} className={`rounded-3xl border bg-surface p-5 shadow-sm ${selected ? "border-brand" : "border-line"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="font-bold text-ink">Bản ghi {item.id}</p><p className="mt-1 text-xs text-ink-muted">{formatDuration(item.duration_seconds)} · {formatSize(item.size_bytes)}</p></div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${selected ? "bg-brand-soft text-brand" : versionNumbers.length > 0 ? "bg-ai text-lavender-ink" : "bg-warm text-ink-muted"}`}>{usageLabel}</span>
              </div>
              <audio controls preload="metadata" src={audioRecordingApi.fileUrl(session.id, item.id)} className="mt-4 w-full" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant={selected ? "secondary" : "brand"} size="sm" loading={busyId === item.id} onClick={() => { void selectRecording(selected ? null : item.id); }}>{selected ? "Bỏ bản ghi khỏi bài hiện tại" : "Dùng và lưu thành phiên bản mới"}</Button>
                {item.transcription_status !== "completed" && !transcribing && <Button variant="secondary" size="sm" icon={<WandSparkles className="size-4" />} loading={busyId === item.id} onClick={() => { void requestTranscript(item.id); }}>Chuyển thành văn bản</Button>}
              </div>

              {transcribing && <div className="mt-4"><Banner tone="info">MindUp đang lắng nghe và chép lại bản ghi…</Banner></div>}
              {item.transcription_status === "failed" && item.transcription_error && <div className="mt-4"><Banner tone="error" action={item.transcription_error.retryable ? <Button variant="secondary" size="sm" onClick={() => { void requestTranscript(item.id); }}>Thử lại</Button> : undefined}>{item.transcription_error.message}</Banner></div>}
              {item.transcription_status === "completed" && item.transcript && (
                <div className="mt-4 rounded-2xl border border-line bg-subtle p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-ink-secondary">{item.transcript}</p>
                  <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => onInsertTranscript(item.transcript ?? "", "append")}>Thêm vào cuối bài</Button><Button variant="secondary" size="sm" onClick={() => onInsertTranscript(item.transcript ?? "", "replace")}>Dùng làm bài viết</Button></div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
