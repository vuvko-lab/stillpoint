// DS-4 STILLPOINT narrative knots. Each knot is triggered from
// [./triggers.ts](./triggers.ts) by a state predicate. Tags bind choice
// side-effects to typed handlers in [./effects.ts](./effects.ts) and
// [./ui-effects.ts](./ui-effects.ts).
//
// Tag vocabulary:
//   # speaker: <label>         — speaker header
//   # speakerColor: <#hex>     — speaker accent color
//   # title: <text>            — narrative title (may contain spaces)
//   # effect: <name>           — invokes narrativeEffects[name] on choice
//   # ui: <name>               — invokes narrativeUiEffects[name] on choice

=== tut_intro ===
# speaker: CHEN
# speakerColor: #47d5a6
# title: Transfer Orders
A woman in a worn maintenance jumpsuit meets you at the airlock. She doesn't smile, but there's something steady in the way she looks at you.
"You're the new station manager. I'm Chen, maintenance lead. Welcome to DS-4 Stillpoint."
She gestures at the dim corridor. "Your corporate permissions are still being configured in the system, so faction channels are locked for now. Don't worry about that yet."
"The next supply sync is coming up. We have one cycle to get ready — review the station, see what we're working with. I'll walk you through it."
* ["Lead the way."]
    # effect: tut_intro_accept
    -> END

=== tut_dispatch ===
# speaker: CHEN
# speakerColor: #47d5a6
# title: Dispatch
"This is the dispatch phase. You've got your hand — crew and opportunity cards. Each card can be sent to a zone slot on the board. That's one action."
She taps the board display. "Faction zones are locked until your permissions come through. But the Workshop, Market, and Connections are open."
A stocky man in grease-stained overalls leans in through the doorway.
"Voss, chief mechanic. Nothing urgent on the docks right now. I could head to the Workshop — turn some of this scrap into usable parts."
* [Dispatch Voss to the Workshop.]
    # effect: tut_dispatch_select_voss
    # ui: arm_voss_spotlight
    -> END

=== tut_voss_done ===
# speaker: VOSS
# speakerColor: #4077d1
# title: Workshop Report
Voss wipes his hands on a rag and reports back.
"Ran 1 Scrap through the fabricator. Got 1 Part out of it — that's the Workshop slot. But I know these machines. Always manage to pull a spare Part from somewhere."
He taps his temple. "That's my dispatch bonus: +1 Part, on top of whatever the slot gives. Keep that in mind when you're deciding who goes where."
"You've still got actions left this cycle. Dispatch more cards, or hit LOG when you're ready to wrap up."
* [Got it. Let me continue.]
    # effect: tut_voss_done_continue
    -> END

=== tut_sync ===
# speaker: CHEN
# speakerColor: #47d5a6
# title: Supply Sync
The station hums as the docking clamps engage. Through the viewport, you can see the supply shuttle latching onto the ring — automated, efficient, impersonal.
"First sync delivery," Chen says, checking her datapad. "Supplies restocked. Corporate's watching now. From here on, every five cycles they'll audit us."
"Dock jobs need to be done on time. Overhead needs to be paid. Miss either, and we get a strike. Three strikes..." She doesn't finish the sentence.
"You're cleared for all station zones now. Factions, docks, everything. Let's get to work."
* [Time to prove ourselves.]
    # effect: tut_sync_complete
    -> END

=== sync1_pass ===
# speaker: CORPORATE RELAY
# speakerColor: #d7ac61
# title: Sync Report: Satisfactory
The comms dish crackles with a burst transmission from DS-3 Coptic at the transit L1.
"Station DS-4: Sync 1 audit received. Overhead current. Dock maintenance on schedule. Continue operations."
Voss tosses a wrench into his toolbox. 'Another glowing review.'
* [Continue operations.]
    -> END

=== sync1_fail ===
# speaker: CORPORATE RELAY
# speakerColor: #d75a5a
# title: Sync Report: Deficiency Notice
The relay signal is flagged priority. Never a good sign.
"DS-4: Sync 1 audit flagged. Performance below acceptable threshold. Strike recorded."
Chen pulls up the next cycle's manifest without a word.
* [We'll do better.]
    -> END
