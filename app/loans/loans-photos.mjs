// The loans' new photos (22 Dec 2026), to compare with the bank's own pictures in DialKit. `at`: which part of the photo the
// 16:9 card shows. Loaded from their own servers while we choose; the picked ones go into public/assets before launch.
// MJ Pro by ciguleva (mjpro.ai): AI-made, free for own projects, credited. A photo's page: https://mjpro.ai/image/collections/<path>
const mjpro = (path, at) => ({ src: `https://img.mjpro-img.com/v1600/collections/${path}.webp`, at });
// Unsplash: the stand-ins of /emigrants (range-data.mjs)
const unsplash = (id, at) => ({ src: `https://images.unsplash.com/photo-${id}?w=1000&q=75&auto=format&fit=crop`, at });
const own = path => ({ src: `/assets/${path}`, cutout: true });

export const PHOTOS = {
  digital: mjpro('beauty/happy_instagram_feed_street_cool_amature_photography_--no_blu_78c09e2a-ee2d-4071-892b-ac412652a2c9_1', '50% 62%'),
  auto: own('auto-loan/silver-crossover.webp'),
  mortgage: unsplash('1666585958641-4f70887372a1', '36% 50%'),
  credit: mjpro('v82/photo_creative_office_--chaos_20_--ar_12581523_--exp_10_--sre_54d8d4b2-671e-480f-a575-fb0c73f61d17_3', '50% 96%'),
  student: mjpro('beauty/conceptual_composition_--chaos_20_--ar_34_--seed_3635394688_-_b8d2ad10-9068-47aa-879c-3625669e5579_1', '50% 60%'),
  import: own('auto-loan/graphite-hatchback.webp'),
  agro: mjpro('v81/Man_picking_oranges_in_an_orange_tree_farm_--chaos_30_--ar_45_8376bc99-afbd-437f-9281-8ae4e14225de_1', '50% 60%'),
  agrocredit: mjpro('v82-preview/nature_editorial_photo_plum_--chaos_50_--ar_34_--exp_30_--raw_1f5bbcbf-7e9d-4512-b005-bee0c4fad4e7_2', '50% 38%'),
  consumer: unsplash('1556911220-bff31c812dba'),
  deposit: unsplash('1508767279710-1445ad3b14d6', '58% 60%'),
  remittance: mjpro('beauty/gen_z_having_fun_against_a_blown-out_sky._--chaos_20_--ar_125_5bc9f7b0-5c58-40ef-acee-68ba50bf8d0e_1', '50% 50%'),
  overdraft: unsplash('1563013544-824ae1b704d3'),
  business: mjpro('beauty/happy_instagram_feed_street_cool_amature_photography_--no_blu_815f4341-f0cd-4f83-aedf-8ca2d3a67a19_2', '50% 44%'),
  startup: unsplash('1560427183-4efd29c38997', '62% 50%'),
  tourism: mjpro('beauty/Starry_sky_snow-capped_mountains_in_the_distance_a_cabin_unde_8ff0c547-49a1-4e68-9df7-a846f5cfd54a_1', '50% 97%'),
};
