<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id', 
        'sku', 
        'price', 
        'stock', 
        'weight_grams', 
        'specs'
    ];

    /**
     * Cast specs (JSONB) to array for easy manipulation.
     */
    protected $casts = [
        'specs' => 'array',
        'price' => 'decimal:2',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
