<?php

namespace App\Services;

use App\Models\Order;
use Exception;
use Illuminate\Support\Facades\DB;

class OrderService
{
    /**
     * Handle the checkout process.
     */
    public function checkout(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            // 1. Create Order
            // 2. Reduce Stock
            // 3. Clear Cart
            // 4. Trigger Shipping Calculation via BiteshipService
            
            return new Order(); // Placeholder
        });
    }

    /**
     * Update order status from Webhook (Biteship).
     */
    public function updateStatusFromWebhook(array $payload): void
    {
        $biteshipOrderId = $payload['order_id'] ?? null;
        $status = $payload['status'] ?? null; // e.g., 'picked', 'delivered'

        if (!$biteshipOrderId) return;

        // Find order by tracking ID or external ID
        $order = Order::where('biteship_order_id', $biteshipOrderId)->first();

        if ($order) {
            $order->update([
                'status' => $this->mapBiteshipStatus($status),
                'tracking_history' => $payload['history'] ?? [],
            ]);
        }
    }

    /**
     * Map Biteship status to internal e-commerce status.
     */
    protected function mapBiteshipStatus(string $status): string
    {
        return match ($status) {
            'confirmed' => 'processing',
            'allocated' => 'processing',
            'picked'    => 'shipped',
            'dropping'  => 'shipped',
            'delivered' => 'completed',
            'rejected'  => 'cancelled',
            default     => 'pending',
        };
    }
}
