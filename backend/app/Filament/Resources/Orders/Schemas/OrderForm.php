<?php

namespace App\Filament\Resources\Orders\Schemas;

use Filament\Schemas\Schema;
use Filament\Schemas\Components\Section;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;

class OrderForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Section::make('Order Details')
                    ->components([
                        TextInput::make('biteship_order_id')
                            ->label('Biteship Tracking ID')
                            ->disabled(),
                        Select::make('status')
                            ->options([
                                'Diproses' => 'Diproses',
                                'Dikirim' => 'Dikirim',
                                'Selesai' => 'Selesai',
                                'Dibatalkan' => 'Dibatalkan',
                            ])
                            ->required(),
                        TextInput::make('total_amount')
                            ->label('Total Amount (IDR)')
                            ->numeric()
                            ->disabled(),
                        Textarea::make('shipping_address')
                            ->columnSpanFull()
                            ->disabled(),
                    ])
                    ->columns(2),
                Section::make('Order Items')
                    ->components([
                        \Filament\Forms\Components\Repeater::make('items')
                            ->relationship('items')
                            ->components([
                                TextInput::make('name')->disabled(),
                                TextInput::make('price')->numeric()->disabled(),
                                TextInput::make('quantity')->numeric()->disabled(),
                            ])
                            ->columns(3)
                            ->addable(false)
                            ->deletable(false)
                            ->reorderable(false),
                    ])
            ]);
    }
}
