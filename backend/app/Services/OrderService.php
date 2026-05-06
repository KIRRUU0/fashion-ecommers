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
            // Get current user (assume authenticated)
            $userId = auth()->id();
            
            if (!$userId) {
                throw new Exception('User must be logged in to checkout');
            }

            // Create the Order record
            $order = Order::create([
                'user_id' => $userId,
                'status' => 'Diproses', // Match frontend Indonesian status
                'total_amount' => $data['total_amount'] ?? ($data['shipping_price'] ?? 0), 
                'shipping_cost' => $data['shipping_price'] ?? 0,
                'shipping_address' => [
                    'destination' => $data['destination'] ?? [],
                    'payment_method' => $data['payment_method'] ?? '',
                    'payment_partner' => $data['payment_partner'] ?? '',
                ],
                'tracking_history' => [],
            ]);

            // Save Order Items
            if (isset($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $item) {
                    $order->items()->create([
                        'product_id' => $item['product_id'] ?? ($item['id'] ?? null),
                        'name' => $item['name'] ?? 'Produk',
                        'price' => $item['price'] ?? 0,
                        'quantity' => $item['quantity'] ?? 1,
                        'image_url' => $item['image_url'] ?? ($item['image'] ?? null),
                    ]);
                    
                    // If total_amount was 0 or just shipping, add item price * quantity
                    if (!isset($data['total_amount'])) {
                        $order->total_amount += ($item['price'] ?? 0) * ($item['quantity'] ?? 1);
                    }
                }
                $order->save();
            }
            
            return $order;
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
            'confirmed' => 'Diproses',
            'allocated' => 'Diproses',
            'picked'    => 'Dikirim',
            'dropping'  => 'Dikirim',
            'delivered' => 'Selesai',
            'rejected'  => 'Dibatalkan',
            default     => 'Diproses',
        };
    }
}
