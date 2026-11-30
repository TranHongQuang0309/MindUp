
# MindUp - Project Context

## 1. Project Information

- Project name: MindUp
- Project type: Graduation Project
- Vietnamese title: Xây dựng website MindUp hỗ trợ luyện tập lập luận
- Target language: Vietnamese

## 2. Project Overview

MindUp là hệ thống website hỗ trợ người dùng
rèn luyện kỹ năng trình bày quan điểm và lập luận
thông qua các nội dung luyện tập.

Người dùng có thể trình bày lập luận bằng văn bản
hoặc ghi âm, quản lý ghi chú, tài liệu tham khảo,
lưu phiên bản và xem lại lịch sử luyện tập.

## 3. Project Objectives

- Hỗ trợ luyện tập kỹ năng lập luận.
- Hỗ trợ trình bày lập luận bằng văn bản và lời nói.
- Quản lý quá trình luyện tập cá nhân.
- Lưu trữ và xem lại các phiên luyện tập.
- Cung cấp phản hồi AI ở mức hỗ trợ tối thiểu.
- Quản trị tài khoản và nội dung luyện tập dùng chung.

## 4. System Actors

### User
- Quản lý tài khoản cá nhân.
- Lựa chọn nội dung luyện tập.
- Luyện tập lập luận.
- Quản lý ghi chú và tài liệu tham khảo.
- Quản lý phiên bản và lịch sử luyện tập.
- Quản lý nội dung luyện tập cá nhân.

### Administrator
- Quản trị tài khoản.
- Quản lý nội dung luyện tập dùng chung.

## 5. Technology Stack

- Frontend: Next.js
- Language: TypeScript
- Styling: Tailwind CSS
- Backend: Laravel PHP
- Database: PostgreSQL
- Communication: RESTful API
- Version Control: Git and GitHub
- UI/UX Design: Figma

## 6. Repository

Root:
D:\MindUp\project\MindUp

Backend:
D:\MindUp\project\MindUp\backend

Development branch:
feature/backend-setup

## 7. System Architecture

- Client-server architecture.
- Frontend and Backend separation.
- RESTful API communication.
- PostgreSQL relational database.
- Private audio file storage.

Authentication implementation:
Verify from existing source code.

## 8. Core Domain Entities

- User
- AuthSession
- PracticeContent
- PracticeSession
- Argument
- AudioRecording
- ArgumentVersion
- Note
- ReferenceSource
- AIFeedback

Actual table names, columns and relationships
must be verified from migrations and models.

## 9. Core Business Concepts

### Practice Content

Nội dung được sử dụng để bắt đầu luyện tập.

### Practice Session

Một lần luyện tập của người dùng dựa trên
một nội dung luyện tập.

### Argument

Bài lập luận hiện tại trong phiên luyện tập.

### Argument Version

Bản lưu nội dung bài lập luận tại một thời điểm.

### Audio Recording

Bản ghi âm phục vụ trình bày lập luận bằng lời nói.

## 10. Architectural Decisions

- Preserve existing working implementations.
- Practice sessions preserve content snapshots.
- Argument versions preserve argument snapshots.
- Original content deletion must not invalidate history.
- Audio recordings must remain private.
- AI failures must not interrupt normal practice.
- AI feedback is stored for later review.
- AI does not provide step-by-step coaching.

## 11. Project Constraints

- Do not change approved business requirements.
- Do not rebuild existing functional modules.
- Do not introduce unnecessary dependencies.
- Do not expose sensitive user data.
- Do not modify frontend during backend-only tasks.

## 12. Current Development Scope

Backend development and verification.

Detailed progress is maintained in:
BACKEND_PROGRESS.md

Implementation plan is maintained in:
BACKEND_ROADMAP.md
