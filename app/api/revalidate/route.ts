import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

// Secret token to secure the webhook endpoint
const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET || 'your-secret-token-here';

export async function POST(request: NextRequest) {
  try {
    // Verify the secret token
    const authHeader = request.headers.get('authorization');
    const secret = authHeader?.replace('Bearer ', '') || request.nextUrl.searchParams.get('secret');
    
    if (secret !== REVALIDATE_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { type, handle, id, tags, paths } = body;

    // Revalidate based on the type of update
    switch (type) {
      case 'product':
        // Revalidate specific product page
        if (handle) {
          revalidatePath(`/products/${handle}`);
          revalidateTag(`product-${handle}`);
        }
        // Revalidate all product-related pages
        revalidateTag('products');
        revalidatePath('/shop');
        revalidatePath('/');
        break;

      case 'collection':
        // Revalidate specific collection page
        if (handle) {
          revalidatePath(`/collections/${handle}`);
          revalidateTag(`collection-${handle}`);
        }
        // Revalidate all collection-related pages
        revalidateTag('collections');
        revalidatePath('/collections');
        break;

      case 'category':
        // Revalidate category-related pages
        revalidateTag('categories');
        revalidatePath('/shop');
        break;

      case 'all':
        // Revalidate everything
        revalidateTag('products');
        revalidateTag('collections');
        revalidateTag('categories');
        revalidatePath('/', 'layout');
        break;

      default:
        // If tags are provided, revalidate those tags
        if (tags && Array.isArray(tags)) {
          tags.forEach((tag: string) => revalidateTag(tag));
        }
        
        // If paths are provided, revalidate those paths
        if (paths && Array.isArray(paths)) {
          paths.forEach((path: string) => revalidatePath(path));
        }
    }

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      type,
      handle,
      id,
    });
  } catch (error) {
    console.error('Error revalidating:', error);
    return NextResponse.json(
      { error: 'Error revalidating', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint for manual testing
export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret');
  const type = request.nextUrl.searchParams.get('type') || 'all';
  const handle = request.nextUrl.searchParams.get('handle');

  if (secret !== REVALIDATE_SECRET) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    switch (type) {
      case 'product':
        if (handle) {
          revalidatePath(`/products/${handle}`);
          revalidateTag(`product-${handle}`);
        }
        revalidateTag('products');
        revalidatePath('/shop');
        revalidatePath('/');
        break;
      case 'collection':
        if (handle) {
          revalidatePath(`/collections/${handle}`);
          revalidateTag(`collection-${handle}`);
        }
        revalidateTag('collections');
        revalidatePath('/collections');
        break;
      case 'all':
        revalidateTag('products');
        revalidateTag('collections');
        revalidateTag('categories');
        revalidatePath('/', 'layout');
        break;
    }

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      type,
      handle,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error revalidating', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

