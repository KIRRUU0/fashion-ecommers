<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Baju', 'slug' => 'baju'],
            ['name' => 'Celana', 'slug' => 'celana'],
        ];

        foreach ($categories as $cat) {
            $category = Category::create($cat);

            if ($cat['name'] === 'Baju') {
                $bajuList = [
                    ['name' => 'Flannel Plaid Shirt', 'price' => 299000, 'img' => 'products/flannel-shirt.jpg', 'sku' => 'BJ-FLN-01'],
                    ['name' => 'Oxford Cotton Shirt', 'price' => 349000, 'img' => 'products/oxford-shirt.jpg', 'sku' => 'BJ-OXF-02'],
                    ['name' => 'Classic Polo Shirt', 'price' => 249000, 'img' => 'products/polo-shirt.jpg', 'sku' => 'BJ-POL-03'],
                    ['name' => 'Graphic T-Shirt Black', 'price' => 199000, 'img' => 'products/tshirt-black.jpg', 'sku' => 'BJ-TSH-04'],
                    ['name' => 'Oversized Linen Shirt', 'price' => 399000, 'img' => 'products/linen-shirt.jpg', 'sku' => 'BJ-LIN-05'],
                    ['name' => 'Knitted Polo Shirt', 'price' => 379000, 'img' => 'products/knitted-polo.jpg', 'sku' => 'BJ-KNP-06'],
                    ['name' => 'Denim Work Shirt', 'price' => 449000, 'img' => 'products/denim-shirt.jpg', 'sku' => 'BJ-DNM-07'],
                    ['name' => 'Basic V-Neck Tee', 'price' => 149000, 'img' => 'products/vneck-tee.jpg', 'sku' => 'BJ-VNK-08'],
                    ['name' => 'Striped Breton Top', 'price' => 279000, 'img' => 'products/striped-top.jpg', 'sku' => 'BJ-STP-09'],
                ];

                foreach ($bajuList as $b) {
                    $product = Product::create([
                        'category_id' => $category->id,
                        'name' => $b['name'],
                        'slug' => Str::slug($b['name']),
                        'description' => 'Kualitas bahan premium, nyaman dipakai sepanjang hari. Cocok untuk gaya formal maupun kasual.',
                        'image_url' => $b['img']
                    ]);
                    ProductVariant::create([
                        'product_id' => $product->id,
                        'sku' => $b['sku'],
                        'price' => $b['price'],
                        'stock' => 50
                    ]);
                }
            } else {
                $celanaList = [
                    ['name' => 'Slim Fit Chinos', 'price' => 399000, 'img' => 'products/chinos.jpg', 'sku' => 'CL-CHN-01'],
                    ['name' => 'Regular Fit Jeans', 'price' => 499000, 'img' => 'products/jeans.jpg', 'sku' => 'CL-JNS-02'],
                    ['name' => 'Pleated Tailored Trousers', 'price' => 549000, 'img' => 'products/trousers.jpg', 'sku' => 'CL-TRS-03'],
                    ['name' => 'Cargo Pants Olive', 'price' => 459000, 'img' => 'products/cargo-pants.jpg', 'sku' => 'CL-CRG-04'],
                    ['name' => 'Jogger Sweatpants', 'price' => 299000, 'img' => 'products/jogger.jpg', 'sku' => 'CL-JGR-05'],
                    ['name' => 'Linen Blend Shorts', 'price' => 249000, 'img' => 'products/shorts.jpg', 'sku' => 'CL-SHR-06'],
                    ['name' => 'Corduroy Pants Navy', 'price' => 529000, 'img' => 'products/corduroy.jpg', 'sku' => 'CL-CRD-07'],
                    ['name' => 'Drawstring Cargo Shorts', 'price' => 229000, 'img' => 'products/cargo-shorts.jpg', 'sku' => 'CL-DCS-08'],
                ];

                foreach ($celanaList as $c) {
                    $product = Product::create([
                        'category_id' => $category->id,
                        'name' => $c['name'],
                        'slug' => Str::slug($c['name']),
                        'description' => 'Potongan yang modern dan material yang tahan lama. Pilihan terbaik untuk menunjang penampilan harian Anda.',
                        'image_url' => $c['img']
                    ]);
                    ProductVariant::create([
                        'product_id' => $product->id,
                        'sku' => $c['sku'],
                        'price' => $c['price'],
                        'stock' => 40
                    ]);
                }
            }
        }
    }
}
