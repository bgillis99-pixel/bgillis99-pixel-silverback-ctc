
/**
 * MILA NEURAL SERVICE: Google Calendar Direct Uplink
 * Designed for Dr. Gillis's on-the-road speed.
 */

export interface GCalEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  status: string;
}

/**
 * Fetches events from Google Calendar.
 * Requires a valid OAuth Access Token from the user's session.
 */
export const fetchGoogleEvents = async (accessToken: string): Promise<GCalEvent[]> => {
  try {
    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=' + new Date().toISOString() + '&maxResults=10&orderBy=startTime&singleEvents=true',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('G-Cal Uplink Saturated');
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.error('MILA G-Cal Error:', error);
    throw error;
  }
};

/**
 * Creates a new event directly in Google Calendar.
 */
export const createGoogleEvent = async (accessToken: string, eventData: any): Promise<GCalEvent> => {
  const response = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    }
  );

  if (!response.ok) {
    throw new Error('G-Cal Write Error');
  }

  return await response.json();
};
