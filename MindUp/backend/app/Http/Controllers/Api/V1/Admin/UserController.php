<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexAdminUserRequest;
use App\Http\Requests\Admin\UpdateAdminUserStatusRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function index(
        IndexAdminUserRequest $request
    ): AnonymousResourceCollection {
        $data = $request->validated();
        $perPage = (int) ($data['per_page'] ?? 12);

        $users = User::query()
            ->when(isset($data['search']), function (
                Builder $query
            ) use ($data): void {
                $search = '%'.$data['search'].'%';
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('full_name', 'ilike', $search)
                        ->orWhere('email', 'ilike', $search);
                });
            })
            ->when(
                isset($data['status']),
                fn (Builder $query) => $query->where(
                    'status',
                    $data['status']
                )
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return AdminUserResource::collection($users);
    }

    public function show(int $userId): AdminUserResource
    {
        return new AdminUserResource(
            User::query()->findOrFail($userId)
        );
    }

    public function updateStatus(
        UpdateAdminUserStatusRequest $request,
        int $userId
    ): JsonResponse {
        $status = $request->validated('status');

        $user = DB::transaction(function () use ($userId, $status): User {
            $user = User::query()->lockForUpdate()->findOrFail($userId);

            if ($user->role !== 'user') {
                throw ValidationException::withMessages([
                    'status' => 'Không được thay đổi trạng thái tài khoản quản trị.',
                ]);
            }

            if ($user->status === $status) {
                return $user;
            }

            $user->status = $status;
            $user->save();

            if ($status === 'locked') {
                DB::table('sessions')->where('user_id', $user->id)->delete();
            }

            return $user;
        });

        return (new AdminUserResource($user))
            ->additional([
                'message' => 'Cập nhật trạng thái tài khoản thành công.',
            ])
            ->response();
    }
}
