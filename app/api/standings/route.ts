import { NextResponse } from 'next/server'
import { getAllTimeStandings, getStandings, toPlaces } from '../../../lib/leaderboard'
import { isHost } from '../../../lib/host'

// Current leaderboard places for the leaderboard roller, which polls this while
// the giveaways page is open so a long stream shows live ranks without a
// reload. Anyone can call this, so usernames are masked unless the request
// comes from an unlocked host browser (lib/host.ts).
export const dynamic = 'force-dynamic'

const headers = { 'cache-control': 'private, no-store' }

export async function GET(req: Request) {
  const reveal = isHost()
  // ?period=all: everyone who has wagered under the code, all time (the
  // roller's wager mode). Otherwise the current race.
  if (new URL(req.url).searchParams.get('period') === 'all') {
    return NextResponse.json({ places: toPlaces(await getAllTimeStandings(), [], reveal) }, { headers })
  }
  const race = await getStandings()
  return NextResponse.json(
    {
      updatedAt: race.updatedAt ?? null,
      paidPlaces: race.prizes.length,
      places: toPlaces(race.competitors, race.prizes, reveal),
    },
    { headers },
  )
}
