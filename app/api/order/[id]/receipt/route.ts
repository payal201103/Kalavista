import { NextRequest, NextResponse } from 'next/server'
import { shopifyFetch } from '@/lib/shopify/client'
import { GET_ORDER_QUERY, CUSTOMER_QUERY } from '@/lib/shopify/queries'
import puppeteer from 'puppeteer-core'
import chromium from '@sparticuz/chromium'
import { escapeHtml } from '@/lib/utils/escapeHtml'

const val = (v?: string | null) =>
  v && v.trim() !== '' ? escapeHtml(v) : '-'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auth = request.headers.get('authorization')
    if (!auth?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const customerAccessToken = auth.replace('Bearer ', '')
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')

    let orderGid: string | undefined

    if (!key) {
      const customer = await shopifyFetch<any>({
        query: CUSTOMER_QUERY,
        variables: { customerAccessToken },
        cache: 'no-store',
      })

      const found = customer.data?.customer?.orders?.edges?.find(
        (e: any) => e.node.id.split('/').pop()?.split('?')[0] === id
      )

      if (!found) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 })
      }

      orderGid = found.node.id
    }

    const result = await shopifyFetch<any>({
      query: GET_ORDER_QUERY,
      variables: {
        id: orderGid || `gid://shopify/Order/${id}?key=${key}`,
      },
      cache: 'no-store',
    })

    const order = result.data?.node
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    console.log("order", JSON.stringify(order, null, 2));

    const money = (a: string, c: string) =>
      new Intl.NumberFormat('en-IN', { style: 'currency', currency: c }).format(
        parseFloat(a)
      )

    const date = (d: string) =>
      new Date(d).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })

    // Helper to render address lines only if value is present
    const addressLine = (label: string, value: string | null | undefined, joinWith?: string) => {
      if (!value || value.trim() === '') return '';
      return joinWith ? `${value}${joinWith}` : `<div>${escapeHtml(value)}</div>`;
    };

    const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
:root {
  --red: #B50141;
  --dark: #323232;
}

body {
  font-family: Arial, sans-serif;
  background: #fff;
  color: var(--dark);
}

.invoice {
  max-width: 820px;
  margin: 0 auto;
  border: 1px solid var(--dark);
}

.header {
  padding: 24px;
  border-bottom: 3px solid var(--red);
}

.brand {
  font-size: 26px;
  font-weight: bold;
  color: var(--red);
}

.meta {
  margin-top: 8px;
  font-size: 12px;
}

.section {
  padding: 20px 24px;
  border-bottom: 1px solid var(--dark);
}

.section h3 {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--red);
  text-transform: uppercase;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  font-size: 12px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.table th,
.table td {
  border: 1px solid var(--dark);
  padding: 8px;
}

.table th {
  background: var(--dark);
  color: #fff;
  font-weight: normal;
}

.table td:last-child,
.table th:last-child {
  text-align: right;
}

.total-row td {
  font-weight: bold;
}

.footer {
  padding: 16px;
  font-size: 11px;
  text-align: center;
  color: var(--dark);
}
</style>
</head>

<body>
<div class="invoice">

  <div class="header">
    <div class="brand">KALAVISTA</div>
    <div class="meta">
      Order Id: #${val(order.id.split('/').pop().split("?")[0])}<br />
      Order No: ${val(order.name)}<br />
      ${date(order.processedAt)}
    </div>
  </div>

  <div class="section">
    <h3>Customer & Order</h3>
    <div class="grid">
      <div>
        <div>Email: ${val(order.email)}</div>
        <div>Phone: ${val(order.shippingAddress.phone)}</div>
      </div>
      <div>
        <div>Payment: ${val(order.financialStatus)}</div>
        <div>Fulfillment: ${val(order.fulfillmentStatus)}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h3>Shipping Address</h3>
    ${order.shippingAddress ? `
      ${addressLine(
        '',
        [
          order.shippingAddress.firstName,
          order.shippingAddress.lastName
        ]
          .filter((v: string | null | undefined) => v && v.trim() !== '')
          .map((v: string) => escapeHtml(v))
          .join(' ')
      )}
      ${addressLine('', order.shippingAddress.company)}
      ${addressLine('', order.shippingAddress.address1)}
      ${addressLine('', order.shippingAddress.address2)}
      ${order.shippingAddress.city && order.shippingAddress.city.trim() !== '' ? `<div>${escapeHtml(order.shippingAddress.city)}${order.shippingAddress.province && order.shippingAddress.province.trim() !== '' ? ', ' + escapeHtml(order.shippingAddress.province) : ''}${order.shippingAddress.zip && order.shippingAddress.zip.trim() !== '' ? ' ' + escapeHtml(order.shippingAddress.zip) : ''}</div>` : ''}
      ${addressLine('', order.shippingAddress.country)}
      ${order.shippingAddress.phone && order.shippingAddress.phone.trim() !== '' ? `<div>Phone: ${escapeHtml(order.shippingAddress.phone)}</div>` : ''}
    ` : `<div>-</div>`}
  </div>

  <div class="section">
    <h3>Items</h3>
    <table class="table">
      <thead>
        <tr>
          <th>Item</th>
          <th>Variant</th>
          <th>Qty</th>
          <th>Unit</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${order.lineItems.edges
          .map((e: any) => {
            const i = e.node;
            const total = parseFloat(i.originalTotalPrice.amount);
            const unit = total / i.quantity;
            let variant = i.variant?.title && i.variant.title !== 'Default Title' ? escapeHtml(i.variant.title) : '-';
            return `
            <tr>
              <td>${val(i.title)}</td>
              <td>${variant}</td>
              <td>${i.quantity}</td>
              <td>${money(unit.toString(), i.originalTotalPrice.currencyCode)}</td>
              <td>${money(total.toString(), i.originalTotalPrice.currencyCode)}</td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h3>Summary</h3>
    <table class="table">
      <tr><td>Subtotal</td><td>${money(order.subtotalPrice.amount, order.currencyCode)}</td></tr>
      <tr><td>Shipping</td><td>${money(order.totalShippingPrice.amount, order.currencyCode)}</td></tr>
      <tr><td>Tax</td><td>${money(order.totalTax.amount, order.currencyCode)}</td></tr>
      <tr class="total-row"><td>Total</td><td>${money(order.totalPrice.amount, order.currencyCode)}</td></tr>
    </table>
  </div>

  <div class="footer">
    support@kalavista.in • +91 77039 79811
  </div>

</div>
</body>
</html>
`

    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    })

    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdf = await page.pdf({ format: 'A4', printBackground: true })
    await browser.close()

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="receipt-${order.name}.pdf"`,
      },
    })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to generate receipt' }, { status: 500 })
  }
}
