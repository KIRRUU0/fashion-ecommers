<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\BiteshipService;
use App\Services\OrderService;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    protected BiteshipService $biteshipService;
    protected OrderService $orderService;

    public function __construct(BiteshipService $biteshipService, OrderService $orderService)
    {
        $this->biteshipService = $biteshipService;
        $this->orderService = $orderService;
    }

    /**
     * Get shipping rates for the current cart.
     */
    public function getShippingRates(Request $request)
    {
        $request->validate([
            'destination_area_id' => 'required|string',
            'items' => 'required|array',
            'items.*.name' => 'required|string',
            'items.*.weight' => 'required|numeric',
            'items.*.quantity' => 'required|integer',
        ]);

        // Origin could be fetched from config or warehouse model
        $origin = ['area_id' => config('services.biteship.origin_area_id')];
        
        $destination = ['area_id' => $request->destination_area_id];
        $items = $request->items;

        $rates = $this->biteshipService->calculateRates($origin, $destination, $items);

        return response()->json($rates);
    }

    /**
     * Create a new order.
     */
    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'shipping_courier' => 'required|string',
            'shipping_price' => 'required|numeric',
            'destination' => 'required|array',
        ]);

        try {
            \Illuminate\Support\Facades\Log::info('Checkout Request received:', $request->all());
            $order = $this->orderService->checkout($request->all());
            return response()->json([
                'message' => 'Order created successfully',
                'order' => $order
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }
}
