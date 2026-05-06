<?php

namespace App\Filament\Resources;

use App\Models\Product;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Get;

class ProductResource extends Resource
{
    protected static ?string $model = Product::class;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Product Information')
                    ->schema([
                        TextInput::make('name')->required()->live(onBlur: true),
                        Select::make('category_id')
                            ->relationship('category', 'name')
                            ->required()
                            ->live(), // Trigger re-render when category changes
                        FileUpload::make('image_url')
                            ->disk('s3') // Ensure using Supabase Storage
                            ->directory('products')
                            ->image(),
                    ]),

                Section::make('Variants & Specs')
                    ->schema([
                        Repeater::make('variants')
                            ->relationship('variants')
                            ->schema([
                                TextInput::make('sku')->required(),
                                TextInput::make('price')->numeric()->prefix('IDR')->required(),
                                TextInput::make('stock')->numeric()->required(),
                                TextInput::make('weight_grams')->numeric()->default(500)->required(),
                                
                                // Conditional specs based on Category
                                Section::make('Specifications')
                                    ->schema(fn (Get $get): array => match ($get('../../category_id')) {
                                        '1' => [ // Assuming 1 is Baju
                                            TextInput::make('specs.chest_circumference')
                                                ->label('Lingkar Dada (cm)')
                                                ->numeric(),
                                            TextInput::make('specs.length')
                                                ->label('Panjang Baju (cm)')
                                                ->numeric(),
                                        ],
                                        '2' => [ // Assuming 2 is Celana
                                            TextInput::make('specs.waist_circumference')
                                                ->label('Lingkar Pinggang (cm)')
                                                ->numeric(),
                                            TextInput::make('specs.thigh_circumference')
                                                ->label('Lingkar Paha (cm)')
                                                ->numeric(),
                                        ],
                                        default => [
                                            TextInput::make('specs.general')
                                                ->label('Catatan Spesifikasi'),
                                        ],
                                    }),
                            ])
                            ->columns(2)
                    ])
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('image_url')->disk('s3'),
                Tables\Columns\TextColumn::make('name')->searchable(),
                Tables\Columns\TextColumn::make('category.name'),
                Tables\Columns\TextColumn::make('variants_count')->counts('variants')->label('Variants'),
            ]);
    }
}
