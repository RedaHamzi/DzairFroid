-- 1. Indexes for performance (Fixes long loading times on HomePage and ShopPage queries)
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(featured);
CREATE INDEX IF NOT EXISTS idx_products_is_new ON public.products(is_new);
CREATE INDEX IF NOT EXISTS idx_products_is_on_sale ON public.products(is_on_sale);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);

-- 2. Update Policy (Needed for the new "Cancel Order" feature)
-- This allows users to legally update the status of their own orders to 'cancelled'
DROP POLICY IF EXISTS "Users can update their own orders" ON public.orders;

CREATE POLICY "Users can update their own orders" 
ON public.orders
FOR UPDATE
USING (auth.uid() = user_id);
