# Calendars and scheduling

Use this guide for date selection, calendar layouts, date-range interactions, and scheduling flows.

## Calendar component variations

There are 32 focused examples:

- `../examples/blocks/calendar-01.svelte` through `calendar-32.svelte`

Open several nearby variants to compare selection mode, range behavior, display density, and surrounding layout. The examples are deliberately kept as separate files so an agent can select a close match instead of guessing from a generic description.

## Calendar embedded in larger layouts

- `../examples/blocks/sidebar-12/` — sidebar page with calendar-related supporting components, including `components/calendars.svelte` and `components/date-picker.svelte`.
- `../examples/blocks/sidebar-15/` — multi-region sidebar page with calendar/date-picker components.
- `../examples/gallery/cards/book-appointment.svelte` — appointment-oriented scheduling card.

## Implementation notes

The standalone calendar examples include `@internationalized/date` and a shadcn-svelte Calendar component. One example initializes a `CalendarDate` and binds it to a single-date Calendar. Check each sample's actual props and value types before reusing it; calendar APIs and date libraries are version-sensitive.

For scheduling forms, make timezone, locale, availability, disabled dates, and confirmation behavior explicit in the actual app. A visual calendar alone does not establish scheduling rules.
