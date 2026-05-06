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
        'shipping_address',
        'tracking_history',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    protected $casts = [
        'tracking_history' => 'array',
        'shipping_address' => 'array',
        'total_amount' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
    ];

    protected $appends = ['total'];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function getTotalAttribute()
    {
        return $this->total_amount;
    }
}
