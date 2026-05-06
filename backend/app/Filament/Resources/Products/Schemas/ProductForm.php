<?php

namespace App\Filament\Resources\Products\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\Repeater;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Schemas\Components\Utilities\Get;

class ProductForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Product Information')
                    ->components([
                        Select::make('category_id')
                            ->relationship('category', 'name')
                            ->required()
                            ->live(),
                        TextInput::make('name')
                            ->required()
                            ->live(onBlur: true),
                        Textarea::make('description')
                            ->columnSpanFull(),
                        FileUpload::make('image_url')
                            ->disk('s3')
                            ->directory('products')
                            ->image(),
                        Toggle::make('is_active')
                            ->default(true),
                    ]),

                Section::make('Variants & Specifications')
                    ->components([
                        Repeater::make('variants')
                            ->relationship('variants')
                            ->components([
                                TextInput::make('sku')->required(),
                                TextInput::make('price')->numeric()->prefix('IDR')->required(),
                                TextInput::make('stock')->numeric()->required(),
                                TextInput::make('weight_grams')->numeric()->default(500)->required(),
                                
                                Section::make('Specifications')
                                    ->components(fn (Get $get): array => match ($get('../../category_id')) {
                                        '1' => [ // Baju
                                            TextInput::make('specs.chest_circumference')
                                                ->label('Lingkar Dada (cm)')
                                                ->numeric(),
                                            TextInput::make('specs.length')
                                                ->label('Panjang Baju (cm)')
                                                ->numeric(),
                                        ],
                                        '2' => [ // Celana
                                            TextInput::make('specs.waist_circumference')
                                                ->label('Lingkar Pinggang (cm)')
                                                ->numeric(),
                                            TextInput::make('specs.thigh_circumference')
                                                ->label('Lingkar Paha (cm)')
                                                ->numeric(),
                                        ],
                                        default => [
                                            TextInput::make('specs.general')->label('Catatan Spesifikasi'),
                                        ],
                                    }),
                            ])
                            ->columns(2)
                    ])
            ]);
    }
}
