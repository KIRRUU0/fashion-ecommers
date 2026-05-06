<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * List all products with their categories and variants.
     */
    public function index(Request $request)
    {
        $query = Product::with(['category', 'variants'])
            ->whereRaw('is_active IS TRUE');

        // Filter by category if provided
        if ($request->has('category') || $request->has('category_id')) {
            $catParam = $request->category ?? $request->category_id;
            $query->whereHas('category', function ($q) use ($catParam) {
                $q->where('slug', $catParam)
                  ->orWhere('id', $catParam);
            });
        }

        $search = $request->search;
        $didYouMean = null;

        // Filter by search query
        if ($search) {
            $query->whereRaw('LOWER(name) LIKE ?', ['%' . strtolower($search) . '%']);
            
            // Check if results are empty to provide "Did you mean"
            $count = (clone $query)->count();
            if ($count === 0) {
                // Find a close match from active products
                $closest = Product::whereRaw('is_active IS TRUE')
                    ->where(function($q) use ($search) {
                        $term = strtolower($search);
                        $start = substr($term, 0, 3);
                        $end = substr($term, -3);
                        $q->whereRaw('LOWER(name) LIKE ?', [$start . '%'])
                          ->orWhereRaw('LOWER(name) LIKE ?', ['%' . $end]);
                    })
                    ->first();
                
                if ($closest) {
                    $didYouMean = $closest->name;
                }
            }
        }

        $products = $query->latest()->get();

        return response()->json([
            'products' => $products,
            'did_you_mean' => $didYouMean
        ]);
    }

    /**
     * Show single product detail with variants.
     */
    public function show($slug)
    {
        $product = Product::with(['category', 'variants'])
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json($product);
    }
}
