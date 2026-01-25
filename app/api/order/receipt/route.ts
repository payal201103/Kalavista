import { NextRequest, NextResponse } from 'next/server';
import { shopifyFetch } from '@/lib/shopify/client';
import { GET_ORDER_QUERY, CUSTOMER_QUERY } from '@/lib/shopify/queries';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { escapeHtml } from '@/lib/utils/escapeHtml';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const requestedOrderNumber = parseInt(orderId, 10);

    if (isNaN(requestedOrderNumber)) {
      return NextResponse.json(
        { error: 'Invalid order ID. Expected numeric order number.' },
        { status: 400 }
      );
    }

    // Get key from query string
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    // Get customer access token from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required. Please provide customer access token.' },
        { status: 401 }
      );
    }

    const customerAccessToken = authHeader.replace('Bearer ', '');
    let orderEdge: {
      node: {
        id: string;
        orderNumber: number;
      };
    } | null = null;

    if (!key) {
      // First, find the order in the customer's orders list to get the GID
      const customerResult = await shopifyFetch<{
        customer: {
          orders: {
            edges: Array<{
              node: {
                id: string;
                orderNumber: number;
              };
            }>;
          };
        } | null;
      }>({
        query: CUSTOMER_QUERY,
        variables: { customerAccessToken },
        cache: 'no-store',
      });

      if (!customerResult.data.customer) {
        return NextResponse.json(
          { error: 'Customer not found' },
          { status: 404 }
        );
      }

      // Find the order by order number
      const foundOrder = customerResult.data.customer.orders.edges.find(
        edge => edge.node.orderNumber === requestedOrderNumber
      );

      if (!foundOrder) {
        return NextResponse.json(
          { error: 'Order not found in your account' },
          { status: 404 }
        );
      }

      orderEdge = foundOrder;
    }

    // Fetch full order details
    const orderResult = await shopifyFetch<{
      node: {
        id: string;
        name: string;
        orderNumber: number;
        email: string;
        phone: string | null;
        processedAt: string;
        totalPrice: {
          amount: string;
          currencyCode: string;
        };
        subtotalPrice: {
          amount: string;
          currencyCode: string;
        };
        totalTax: {
          amount: string;
          currencyCode: string;
        };
        totalShippingPrice: {
          amount: string;
          currencyCode: string;
        };
        currencyCode: string;
        lineItems: {
          edges: Array<{
            node: {
              id: string;
              title: string;
              quantity: number;
              variant: {
                id: string;
                title: string;
                price: {
                  amount: string;
                  currencyCode: string;
                };
                product: {
                  id: string;
                  title: string;
                };
              } | null;
              originalTotalPrice: {
                amount: string;
                currencyCode: string;
              };
            };
          }>;
        };
        shippingAddress: {
          firstName: string;
          lastName: string;
          company: string | null;
          address1: string;
          address2: string | null;
          city: string;
          province: string;
          country: string;
          zip: string;
          phone: string | null;
        } | null;
        billingAddress: {
          firstName: string;
          lastName: string;
          company: string | null;
          address1: string;
          address2: string | null;
          city: string;
          province: string;
          country: string;
          zip: string;
          phone: string | null;
        } | null;
        statusUrl: string;
        financialStatus: string;
        fulfillmentStatus: string;
      } | null;
    }>({
      query: GET_ORDER_QUERY,
      variables: { id: orderEdge?.node.id || `gid://shopify/Order/${orderId}?key=${key}` },
      cache: 'no-store',
    });

    if (!orderResult.data.node) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const order = orderResult.data.node;

    // Helper functions
    const formatCurrency = (amount: string, currencyCode: string) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currencyCode,
      }).format(parseFloat(amount));
    };

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    // Generate HTML for receipt
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      background-color: #FEF9F5;
      color: #433939;
      line-height: 1.6;
    }
    
    .receipt-container {
      max-width: 210mm;
      margin: 0 auto;
      background: white;
      padding: 0;
    }
    
    .header {
      background: linear-gradient(135deg, #47102f 0%, #5a1a3d 100%);
      color: white;
      padding: 40px 30px;
      text-align: center;
    }
    
    .logo {
      font-size: 28px;
      font-weight: bold;
      letter-spacing: 2px;
      margin-bottom: 10px;
    }
    
    .header-title {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    
    .order-number {
      font-size: 16px;
      margin-bottom: 5px;
    }
    
    .order-date {
      font-size: 13px;
      opacity: 0.9;
    }
    
    .content {
      padding: 30px;
    }
    
    .info-section {
      display: flex;
      gap: 20px;
      margin-bottom: 25px;
      background: #F9F8F7;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #E5E2E0;
    }
    
    .info-group {
      flex: 1;
    }
    
    .info-title {
      font-size: 13px;
      font-weight: bold;
      color: #47102f;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 2px solid #47102f;
    }
    
    .info-text {
      font-size: 11px;
      color: #433939;
      margin-bottom: 8px;
      line-height: 1.8;
    }
    
    .section-title {
      font-size: 14px;
      font-weight: bold;
      color: #47102f;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #E5E2E0;
    }
    
    .address-box {
      background: #F9F8F7;
      padding: 18px;
      border-radius: 6px;
      border-left: 4px solid #47102f;
      margin-bottom: 25px;
      font-size: 11px;
      line-height: 1.8;
      color: #433939;
    }
    
    .address-box p {
      margin-bottom: 5px;
    }
    
    .table-container {
      margin-bottom: 25px;
      overflow-x: auto;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }
    
    thead {
      background: #47102f;
      color: white;
    }
    
    th {
      padding: 12px 8px;
      text-align: left;
      font-weight: bold;
      font-size: 10px;
    }
    
    th:last-child,
    td:last-child {
      text-align: right;
    }
    
    th:nth-child(3),
    td:nth-child(3),
    th:nth-child(4),
    td:nth-child(4) {
      text-align: right;
    }
    
    tbody tr {
      border-bottom: 1px solid #E5E2E0;
    }
    
    tbody tr:nth-child(even) {
      background: #F9F8F7;
    }
    
    td {
      padding: 12px 8px;
      color: #433939;
    }
    
    .item-name {
      font-weight: bold;
    }
    
    .item-variant {
      color: #666;
      font-size: 10px;
    }
    
    .summary-table {
      margin-top: 20px;
      width: 100%;
    }
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #E5E2E0;
      font-size: 11px;
    }
    
    .summary-row.total {
      background: #F9F8F7;
      font-weight: bold;
      font-size: 13px;
      color: #47102f;
      padding: 15px 0;
      border-top: 2px solid #47102f;
      border-bottom: 2px solid #47102f;
      margin-top: 5px;
    }
    
    .footer {
      background: #F9F8F7;
      padding: 30px;
      text-align: center;
      border-top: 2px solid #E5E2E0;
      margin-top: 30px;
    }
    
    .footer-title {
      font-size: 12px;
      font-weight: bold;
      color: #433939;
      margin-bottom: 10px;
    }
    
    .footer-text {
      font-size: 10px;
      color: #666;
      margin-bottom: 8px;
    }
    
    .footer-contact {
      font-size: 9px;
      color: #888;
      margin-top: 15px;
    }
    
    @media print {
      body {
        background: white;
      }
      .receipt-container {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <!-- Header -->
    <div class="header">
      <div class="logo">PALAK TREHAN</div>
      <div class="header-title">Order Receipt</div>
      <div class="order-number">Order ${escapeHtml(order.name)}</div>
      <div class="order-date">${formatDate(order.processedAt)}</div>
    </div>
    
    <!-- Content -->
    <div class="content">
      <!-- Order Info -->
      <div class="info-section">
        <div class="info-group">
          <div class="info-title">Order Details</div>
          <div class="info-text">Order Number: ${escapeHtml(order.name)}</div>
          <div class="info-text">Email: ${escapeHtml(order.email)}</div>
          ${order.phone ? `<div class="info-text">Phone: ${order.phone}</div>` : ''}
        </div>
        <div class="info-group">
          <div class="info-title">Payment Status</div>
          <div class="info-text">Status: ${escapeHtml(order.financialStatus)}</div>
          <div class="info-text">Fulfillment: ${escapeHtml(order.fulfillmentStatus)}</div>
        </div>
      </div>
      
      <!-- Shipping Address -->
      ${order.shippingAddress ? `
      <div>
        <div class="section-title">Shipping Address</div>
        <div class="address-box">
          <p><strong>${escapeHtml(order.shippingAddress.firstName)} ${escapeHtml(order.shippingAddress.lastName)}</strong></p>
          ${order.shippingAddress.company ? `<p>${order.shippingAddress.company}</p>` : ''}
          <p>${escapeHtml(order.shippingAddress.address1)}</p>
          ${order.shippingAddress.address2 ? `<p>${escapeHtml(order.shippingAddress.address2)}</p>` : ''}
          <p>${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.province)} ${escapeHtml(order.shippingAddress.zip)}</p>
          <p>${order.shippingAddress.country}</p>
          ${order.shippingAddress.phone ? `<p style="margin-top: 8px;"><strong>Phone:</strong> ${order.shippingAddress.phone}</p>` : ''}
        </div>
      </div>
      ` : ''}
      
      <!-- Order Items -->
      <div>
        <div class="section-title">Order Items</div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Variant</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.lineItems.edges.map((edge) => {
                const item = edge.node;
                const unitPrice = parseFloat(item.originalTotalPrice.amount) / item.quantity;
                const totalPrice = parseFloat(item.originalTotalPrice.amount);
                return `
                  <tr>
                    <td class="item-name">${item.title}</td>
                    <td class="item-variant">${item.variant?.title || 'Default'}</td>
                    <td>${item.quantity}</td>
                    <td>${formatCurrency(unitPrice.toString(), item.originalTotalPrice.currencyCode)}</td>
                    <td><strong>${formatCurrency(totalPrice.toString(), item.originalTotalPrice.currencyCode)}</strong></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Order Summary -->
      <div>
        <div class="section-title">Order Summary</div>
        <div class="summary-table">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>${formatCurrency(order.subtotalPrice.amount, order.currencyCode)}</span>
          </div>
          <div class="summary-row">
            <span>Shipping:</span>
            <span>${formatCurrency(order.totalShippingPrice.amount, order.currencyCode)}</span>
          </div>
          <div class="summary-row">
            <span>Tax:</span>
            <span>${formatCurrency(order.totalTax.amount, order.currencyCode)}</span>
          </div>
          <div class="summary-row total">
            <span>Total Amount:</span>
            <span>${formatCurrency(order.totalPrice.amount, order.currencyCode)}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <div class="footer-title">Thank you for your order!</div>
      <div class="footer-text">We appreciate your business and hope you love your purchase.</div>
      <div class="footer-contact">
        For any questions, please contact our support team.<br>
        Email: palaktrehan.label@gmail.com | Phone: +91 70428 31020
      </div>
    </div>
  </div>
</body>
</html>
    `;

    // Configure Chromium for serverless (Vercel)
    const isProduction = process.env.NODE_ENV === 'production';
    
    // Get executable path - use Chromium for production, try to find Chrome for development
    let executablePath: string | undefined;
    if (isProduction) {
      executablePath = await chromium.executablePath();
    } else {
      // Check for CHROME_PATH environment variable first
      if (process.env.CHROME_PATH) {
        executablePath = process.env.CHROME_PATH;
      } else {
        // In development, try common Chrome/Chromium paths
        const possiblePaths = [
          '/usr/bin/google-chrome',
          '/usr/bin/google-chrome-stable',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        ];
        
        // Try to find Chrome/Chromium
        const { execSync } = require('child_process');
        const fs = require('fs');
        try {
          // Try 'which' command on Unix-like systems
          executablePath = execSync('which google-chrome || which chromium || which chromium-browser', { encoding: 'utf-8' }).trim();
        } catch {
          // If not found, try the possible paths
          for (const path of possiblePaths) {
            try {
              fs.accessSync(path);
              executablePath = path;
              break;
            } catch {
              // Continue to next path
            }
          }
        }
      }
      
      // If still not found, throw an error with helpful message
      if (!executablePath) {
        throw new Error(
          'Chrome/Chromium not found. Please install Chrome or Chromium, or set CHROME_PATH environment variable. Example: export CHROME_PATH=/usr/bin/google-chrome'
        );
      }
    }
    
    // Launch browser with Chromium
    const browser = await puppeteer.launch({
      args: isProduction ? chromium.args : ['--no-sandbox', '--disable-setuid-sandbox'],
      defaultViewport: { width: 1920, height: 1080 },
      executablePath,
      headless: true,
    });

    try {
      const page = await browser.newPage();
      
      // Set content and wait for fonts/styles to load
      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
      });

      // Generate PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '10mm',
          right: '10mm',
          bottom: '10mm',
          left: '10mm',
        },
      });

      return new NextResponse(Buffer.from(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="receipt-${order.name}.pdf"`,
        },
      });
    } finally {
      await browser.close();
    }
  } catch (error) {
    console.error('Error generating receipt:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate receipt',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
