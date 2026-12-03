/**
 * Explicit column projection for `public.properties` when queried by tenants,
 * the public landing page, or shared match-pipeline views.
 *
 * Intentionally EXCLUDES sensitive landlord & internal review columns:
 *   - `documents` (landlord proof-of-ownership, FICA, ID, title deeds)
 *   - `approval_notes`, `reviewed_by`, `reviewed_at`, `submitted_at`
 */
export const PUBLIC_PROPERTY_COLUMNS = [
  'id',
  'landlord_id',
  'building_id',
  'room_type_id',
  'unit_label',
  'tenant_allowed',
  'title',
  'description',
  'address',
  'area',
  'city',
  'province',
  'postal_code',
  'property_type',
  'complex_name',
  'price',
  'deposit',
  'deposit_amount',
  'lease_term',
  'lease_term_months',
  'bedrooms',
  'bathrooms',
  'size',
  'parking_bays',
  'parking_type',
  'amenities',
  'water_included',
  'electricity_type',
  'max_occupants',
  'furnished',
  'pet_friendly',
  'available_from',
  'image_urls',
  'is_active',
  'approval_status',
  'created_at'
].join(', ');
