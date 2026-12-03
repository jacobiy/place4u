import { supabase } from '../../../utils/Supabase'
import { PUBLIC_PROPERTY_COLUMNS } from '../../../utils/propertyColumns'

// Columns shown on the public landing page. The landlord embed gives us the
// verified owner's display name for the trust badge.
const SELECT_WITH_LANDLORD = `
  ${PUBLIC_PROPERTY_COLUMNS},
  landlord:users!properties_landlord_id_fkey(full_name)
`

/**
 * Fetch live, publicly listable properties for the marketing landing page.
 *
 * Only approved + active listings are returned. The function degrades
 * gracefully across environments: it retries without the approval filter if the
 * approval columns have not been migrated, and retries with a bare `select('*')`
 * if the landlord embed (or anon RLS on `users`) is unavailable.
 *
 * @returns {Promise<Array|null>} rows on success (possibly empty), or `null`
 *   when every query attempt failed (e.g. the table is unreadable).
 */
export const getFeaturedProperties = async ({ limit = 24 } = {}) => {
  const attempts = [
    { table: 'public_properties', select: PUBLIC_PROPERTY_COLUMNS, approvedOnly: true },
    { table: 'properties', select: SELECT_WITH_LANDLORD, approvedOnly: true },
    { table: 'properties', select: PUBLIC_PROPERTY_COLUMNS, approvedOnly: true },
    { table: 'properties', select: PUBLIC_PROPERTY_COLUMNS, approvedOnly: false }
  ]

  for (const { table, select, approvedOnly } of attempts) {
    let query = supabase
      .from(table)
      .select(select)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (approvedOnly) query = query.eq('approval_status', 'approved')

    const { data, error } = await query
    if (!error) return data || []
  }

  console.warn(
    'Could not load live properties for the landing page. Ensure public_properties is readable (see database/properties_column_security.sql).'
  )
  return null
}

/**
 * Fetch a single property by its ID for the residence detail page.
 *
 * @param {string} id
 * @returns {Promise<Object|null>} property row on success, or null
 */
export const getPropertyById = async (id) => {
  if (!id) return null

  const attempts = [
    { table: 'public_properties', select: PUBLIC_PROPERTY_COLUMNS },
    { table: 'properties', select: SELECT_WITH_LANDLORD },
    { table: 'properties', select: PUBLIC_PROPERTY_COLUMNS }
  ]

  for (const { table, select } of attempts) {
    const { data, error } = await supabase
      .from(table)
      .select(select)
      .eq('id', id)
      .maybeSingle()

    if (!error && data) return data
  }

  return null
}
