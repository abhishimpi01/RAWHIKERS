// Field syntax: name[:type][!]  type = long | num | bool | date | json | a|b|c | @table
// A leading "=" makes a field read-only; "!" marks it required.
type Table = { label: string; fields: string; soft?: boolean; fixed?: boolean; noAdd?: boolean };
const list = (label: string): Table => ({ label, fields: "name!, sort_order:num" });
const bullets = (label: string): Table => ({ label, fields: "trek_id:@treks!, text:long!, sort_order:num" });

export const groups: Record<string, Record<string, Table>> = {
  Inbox: {
    enquiries: { label: "Enquiries", soft: true, noAdd: true, fields: "=reference_no, =full_name, =phone, =email, =trek_name, =preferred_month, =participants, =message:long, status:new|contacted|closed|spam" },
    contact_messages: { label: "Messages", noAdd: true, fields: "=name, =email, =message:long, status:unread|read|replied" },
    enquiry_notes: { label: "Enquiry notes", fields: "enquiry_id:@enquiries!, note:long!" },
  },
  Treks: {
    treks: { label: "Treks", soft: true, fields: "name!, slug!, location!, duration_days:num!, starting_price:num!, status:draft|published|archived, region_id:@regions, state_id:@states, difficulty_id:@difficulty_levels, category_id:@trek_categories, max_altitude_ft:num, max_altitude_label, distance_km:num, short_description:long, overview:long, activity, start_point, end_point, meals, accommodation, preparation:json, is_featured:bool, featured_order:num, meta_title, meta_description:long" },
    trek_itineraries: { label: "Itinerary days", fields: "trek_id:@treks!, day_number:num!, title!, route, description:long, distance_km:num, duration_label, start_altitude_ft:num, end_altitude_ft:num, image_url:image" },
    trek_departures: { label: "Departures", fields: "trek_id:@treks!, start_date:date!, end_date:date!, price:num, notes:long, is_published:bool" },
    trek_highlights: bullets("Highlights"),
    trek_inclusions: bullets("Inclusions"),
    trek_exclusions: bullets("Exclusions"),
    trek_faqs: { label: "FAQs", fields: "trek_id:@treks!, question!, answer:long!, sort_order:num" },
    trek_months: { label: "Trek months", fields: "trek_id:@treks!, month_id:@months!" },
    trek_seasons: { label: "Trek seasons", fields: "trek_id:@treks!, season_id:@seasons!" },
  },
  Website: {
    homepage_sections: { label: "Homepage", fields: "key!, content:json, sort_order:num, is_published:bool" },
    content_pages: { label: "Pages", fields: "title!, slug!, content:long, image_url:image, is_published:bool" },
    testimonials: { label: "Testimonials", fields: "author_name!, quote:long!, trek_name, rating:num, avatar_url:image, sort_order:num, is_published:bool" },
    site_settings: { label: "Site settings", fixed: true, noAdd: true, fields: "logo_url:image, logo_on_dark_url:image, site_name, tagline, email, phone, whatsapp, instagram, youtube, office_address:long, latitude:num, longitude:num, meta_title, meta_description:long, og_image_url, hero_stats:json" },
  },
  Media: {
    media_library: { label: "Media links", fields: "url:image!, alt_text, caption" },
    gallery_items: { label: "Gallery", fields: "media_id:@media_library!, category!, caption, trek_id:@treks, sort_order:num, is_published:bool" },
    trek_images: { label: "Trek images", fields: "trek_id:@treks!, media_id:@media_library!, type:cover|banner|gallery, sort_order:num" },
  },
  Lists: {
    regions: list("Regions"), states: list("States"), difficulty_levels: list("Difficulty"),
    trek_categories: list("Categories"), seasons: list("Seasons"),
    months: { label: "Months", fields: "name!, month_number:num!" },
    duration_categories: { label: "Durations", fields: "name!, min_days:num!, max_days:num!, sort_order:num" },
  },
};

export const parseFields = (spec: string) =>
  spec.split(", ").map((part) => {
    const [name = "", type = "text"] = part.replace(/^=|!$/g, "").split(":");
    return { name, type, readOnly: part.startsWith("="), required: part.endsWith("!") };
  });
