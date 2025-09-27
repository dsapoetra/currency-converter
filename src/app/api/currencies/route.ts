import { NextResponse } from 'next/server';

const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY;
const EXCHANGE_RATE_API_URL = 'https://v6.exchangerate-api.com/v6';

export async function GET() {
  if (!EXCHANGE_RATE_API_KEY) {
    return NextResponse.json(
      { error: 'API key not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${EXCHANGE_RATE_API_URL}/${EXCHANGE_RATE_API_KEY}/codes`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch currencies');
    }

    const data = await response.json();
    
    if (data.result !== 'success') {
      throw new Error(data['error-type'] || 'Failed to fetch currencies');
    }

    const currencies = data.supported_codes.map((code: [string, string]) => code[0]).sort();

    const popularCurrencies = [
      'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'KRW'
    ];

    return NextResponse.json({
      popular: popularCurrencies,
      all: currencies
    });

  } catch (error) {
    console.error('Currencies fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch currencies' },
      { status: 500 }
    );
  }
}