<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['full_name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function practiceContents(): HasMany
    {
        return $this->hasMany(
            PracticeContent::class,
            'created_by'
        );
    }

    public function practiceSessions(): HasMany
    {
        return $this->hasMany(
            PracticeSession::class,
            'user_id'
        );
    }

    public function createdTopics(): HasMany
    {
        return $this->hasMany(Topic::class, 'created_by');
    }

    public function createdArgumentStructures(): HasMany
    {
        return $this->hasMany(ArgumentStructure::class, 'created_by');
    }
}
