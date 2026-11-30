<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class UserProfileController extends Controller
{
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $data = $request->safe()->only(['full_name', 'email']);
        $emailChanged = array_key_exists('email', $data)
            && $data['email'] !== $request->user()->email;

        $user = DB::transaction(function () use (
            $request,
            $data,
            $emailChanged
        ): User {
            $user = User::query()
                ->lockForUpdate()
                ->findOrFail($request->user()->id);

            $user->fill($data);

            if ($emailChanged) {
                $user->email_verified_at = null;
            }

            if ($user->isDirty()) {
                $user->save();
            }

            return $user;
        });

        if ($emailChanged) {
            $user->sendEmailVerificationNotification();
        }

        return response()->json([
            'message' => 'Cập nhật thông tin cá nhân thành công.',
            'data' => $user->only([
                'id',
                'full_name',
                'email',
                'role',
                'status',
                'email_verified_at',
            ]),
        ]);
    }

    public function changePassword(
        ChangePasswordRequest $request
    ): JsonResponse {
        if (! $request->hasSession()) {
            abort(
                400,
                'Yêu cầu đổi mật khẩu phải đến từ ứng dụng web được tin cậy.'
            );
        }

        $data = $request->validated();
        $currentSessionId = $request->session()->getId();

        $user = DB::transaction(function () use (
            $request,
            $data,
            $currentSessionId
        ): User {
            $user = User::query()
                ->lockForUpdate()
                ->findOrFail($request->user()->id);

            $user->password = $data['password'];
            $user->setRememberToken(Str::random(60));
            $user->save();

            DB::table('sessions')
                ->where('user_id', $user->id)
                ->where('id', '<>', $currentSessionId)
                ->delete();

            return $user;
        });

        Auth::guard('web')->setUser($user);
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Đổi mật khẩu thành công.',
        ]);
    }
}
