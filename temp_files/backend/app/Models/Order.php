<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'biteship_order_id',
        'status',
        'total_amount',
        'shipping_cost',
        'tracking_history',
    ];

    protected $casts = [
        'tracking_history' => 'array',
        'total_amount' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
    ];
}
