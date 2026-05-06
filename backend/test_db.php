<?php
$regions = [
    'aws-0-ap-southeast-1.pooler.supabase.com', // Singapore
    'aws-0-ap-southeast-3.pooler.supabase.com', // Jakarta
];

foreach ($regions as $host) {
    echo "Trying $host...\n";
    $dsn = "pgsql:host=$host;port=6543;dbname=postgres;sslmode=require";
    try {
        $pdo = new PDO($dsn, 'postgres.mpuszyfmcshyhvnzshku', 'D7NgPicutPEW22M5');
        echo "SUCCESS: $host\n";
        exit(0);
    } catch (PDOException $e) {
        echo "FAILED: " . $e->getMessage() . "\n";
    }
}
echo "ALL FAILED\n";
