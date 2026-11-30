<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminUserStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in(['active', 'locked']),
            ],
            'role' => ['prohibited'],
            'full_name' => ['prohibited'],
            'email' => ['prohibited'],
            'password' => ['prohibited'],
            'email_verified_at' => ['prohibited'],
        ];
    }
}
