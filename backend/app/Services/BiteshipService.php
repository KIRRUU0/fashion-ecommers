<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Exception;

class BiteshipService
{
    protected string $baseUrl;
    protected ?string $apiKey;

    public function __construct()
    {
        $this->baseUrl = 'https://api.biteship.com';
        $this->apiKey = config('services.biteship.key');
    }

    /**
     * Calculate shipping rates based on weight and destination.
     */
    public function calculateRates(array $origin, array $destination, array $items): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => $this->apiKey,
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/v1/rates/couriers", [
                'origin_area_id' => $origin['area_id'],
                'destination_area_id' => $destination['area_id'],
                'items' => $items, // Should include weight, quantity, name
            ]);

            if ($response->failed()) {
                throw new Exception("Biteship API Error: " . $response->body());
            }

            return $response->json();
        } catch (Exception $e) {
            logger()->error('Biteship Rate Calculation Failed', ['message' => $e->getMessage()]);
            return [];
        }
    }

    /**
     * Create a shipment/order in Biteship.
     */
    public function createShipment(array $orderData): array
    {
        // Implementation for creating actual shipment
        return [];
    }
}
