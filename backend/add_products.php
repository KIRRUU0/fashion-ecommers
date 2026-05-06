<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Str;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

try {
    $baju = Category::where('name', 'Baju')->first();
    $celana = Category::where('name', 'Celana')->first();

    $products = [
        ['cat' => $baju, 'name' => 'Vintage Graphic Tee', 'price' => 185000],
        ['cat' => $baju, 'name' => 'Linen Relaxed Shirt', 'price' => 320000],
        ['cat' => $baju, 'name' => 'Heavyweight Black Hoodie', 'price' => 450000],
        ['cat' => $baju, 'name' => 'Flannel Plaid Shirt', 'price' => 295000],
        ['cat' => $baju, 'name' => 'Knitted Polo Shirt', 'price' => 350000],
        ['cat' => $celana, 'name' => 'Loose Fit Denim Jeans', 'price' => 425000],
        ['cat' => $celana, 'name' => 'Utility Cargo Pants', 'price' => 385000],
        ['cat' => $celana, 'name' => 'Tech Jogger Pants', 'price' => 315000],
        ['cat' => $celana, 'name' => 'Pleated Tailored Trousers', 'price' => 480000],
        ['cat' => $celana, 'name' => 'Essential Sweatpants', 'price' => 250000],
    ];

    foreach ($products as $p) {
        echo "Adding: " . $p['name'] . "\n";
        $product = Product::updateOrCreate(
            ['name' => $p['name']],
            [
                'category_id' => $p['cat']->id,
                'slug' => Str::slug($p['name']),
                'description' => 'Produk fashion premium dari koleksi terbaru kami.',
                'image_url' => 'products/' . Str::slug($p['name']) . '.jpg',
                'is_active' => true
            ]
        );

        ProductVariant::updateOrCreate(
            ['product_id' => $product->id],
            ['name' => 'Default', 'price' => $p['price'], 'stock' => 50, 'size' => 'M', 'color' => 'Original']
        );
    }
    echo "SUCCESS: 10 Products Added.\n";
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
