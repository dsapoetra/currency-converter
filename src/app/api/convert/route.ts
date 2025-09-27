import { NextRequest, NextResponse } from 'next/server';

const EXCHANGE_RATE_API_KEY = process.env.EXCHANGE_RATE_API_KEY;
const EXCHANGE_RATE_API_URL = 'https://v6.exchangerate-api.com/v6';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const amount = searchParams.get('amount');

  if (!from || !to || !amount) {
    return NextResponse.json(
      { error: 'Missing required parameters: from, to, amount' },
      { status: 400 }
    );
  }

  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) {
    return NextResponse.json(
      { error: 'Invalid amount parameter' },
      { status: 400 }
    );
  }

  if (!EXCHANGE_RATE_API_KEY) {
    return NextResponse.json(
      { error: 'API key not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${EXCHANGE_RATE_API_URL}/${EXCHANGE_RATE_API_KEY}/pair/${from.toUpperCase()}/${to.toUpperCase()}/${numAmount}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rates');
    }

    const data = await response.json();
    
    if (data.result !== 'success') {
      return NextResponse.json(
        { error: data['error-type'] || 'Conversion failed' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      from: data.base_code,
      to: data.target_code,
      amount: numAmount,
      converted: data.conversion_result,
      rate: data.conversion_rate,
      lastUpdated: new Date(data.time_last_update_unix * 1000).toLocaleDateString()
    });

  } catch (error) {
    console.error('Currency conversion error:', error);
    return NextResponse.json(
      { error: 'Failed to convert currency' },
      { status: 500 }
    );
  }
}