-- Restores demo reward catalog rows if they were removed in shared/dev environments.
-- This keeps Demo Player test flows stable (e.g., Coffee @ 100 coins).

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Coffee', 'Hot brewed coffee', 'drinks', 100, -1, true, true
where not exists (select 1 from public.rewards where name = 'Coffee');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Energy Drink', 'Red Bull or Monster', 'drinks', 150, 50, true, true
where not exists (select 1 from public.rewards where name = 'Energy Drink');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Sandwich', 'Grilled chicken sandwich', 'snacks', 200, 30, false, true
where not exists (select 1 from public.rewards where name = 'Sandwich');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Pizza Slice', 'Cheesy pepperoni slice', 'snacks', 180, 20, true, true
where not exists (select 1 from public.rewards where name = 'Pizza Slice');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select '30 Min Bonus', 'Extra 30 minutes playtime', 'playtime', 300, -1, true, true
where not exists (select 1 from public.rewards where name = '30 Min Bonus');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select '1 Hour Bonus', 'Extra 1 hour playtime', 'playtime', 500, -1, false, true
where not exists (select 1 from public.rewards where name = '1 Hour Bonus');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Gaming Mousepad', 'RGB gaming mousepad', 'merch', 1000, 10, false, true
where not exists (select 1 from public.rewards where name = 'Gaming Mousepad');

insert into public.rewards (name, description, category, coin_cost, stock_count, is_popular, is_enabled)
select 'Arcade T-Shirt', 'Exclusive Arcade OS tee', 'merch', 2000, 5, false, true
where not exists (select 1 from public.rewards where name = 'Arcade T-Shirt');

update public.rewards
set is_enabled = true
where name in (
  'Coffee',
  'Energy Drink',
  'Sandwich',
  'Pizza Slice',
  '30 Min Bonus',
  '1 Hour Bonus',
  'Gaming Mousepad',
  'Arcade T-Shirt'
);
