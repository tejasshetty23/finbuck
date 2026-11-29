import { NextResponse } from 'next/server'
import { getAllTimeStandings, getStandings, prizeFor } from '../../../lib/leaderboard'

// Current leaderboard places for the leaderboard roller, which polls this while
// the giveaways page is open so a long stream shows live ranks without a
// reload. Full usernames on purpose: the roller is a stream tool and the
// drawn place's holder is read out on air.
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  // ?period=all: everyone who has wagered under the code, all time (the
  // roller's wager mode). Otherwise the current race.
  if (new URL(req.url).searchParams.get('period') === 'all') {
    const all = await getAllTimeStandings()
    return NextResponse.json(
      { places: all.map((c) => ({ position: c.position, name: c.name, wagered: c.wagered, prize: null })) },
      { headers: { 'cache-control': 'no-store' } },
    )
  }
  const race = await getStandings()
  return NextResponse.json(
    {
      updatedAt: race.updatedAt ?? null,
      paidPlaces: race.prizes.length,
      places: race.competitors.map((c) => ({
        position: c.position,
        name: c.name,
        wagered: c.wagered,
        prize: prizeFor(race.prizes, c.position),
      })),
    },
    { headers: { 'cache-control': 'no-store' } },
  )
}
