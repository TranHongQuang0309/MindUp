<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['position', 'title', 'prompt'])]
class ArgumentStructureStep extends Model
{
    public $timestamps = false;

    public function argumentStructure(): BelongsTo
    {
        return $this->belongsTo(ArgumentStructure::class);
    }
}
