<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class BiteshipWebhookController extends Controller
{
    protected OrderService $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    /**
     * Handle incoming webhook from Biteship.
     */
    public function handle(Request $request)
    {
        // 1. Verify Webhook Secret (Biteship sends a signature or uses a token)
        $token = $request->header('X-Biteship-Token');
        if ($token !== config('services.biteship.webhook_token')) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $payload = $request->all();
        
        Log::info('Biteship Webhook Received', $payload);

        try {
            // Update order status in database
            $this->orderService->updateStatusFromWebhook($payload);
            
            return response()->json(['message' => 'Status Updated Successfully']);
        } catch (\Exception $e) {
            Log::error('Biteship Webhook Processing Failed', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'Internal Server Error'], 500);
        }
    }
}
