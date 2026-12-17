const audioFiles = import.meta.glob('./assets/song/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

const artworkFiles = import.meta.glob('./assets/song/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?url',
});

const artworkByTitle = new Map(Object.entries(artworkFiles).map(([path, src]) => {
  const filename = path.split('/').pop().replace(/\.[^.]+$/, '').trim().toLowerCase();
  return [filename, src];
}));

const songOrder = ['Old shadow', 'NPC', 'Heart beats', 'Same Old Me'];

const sampleSongDetails = {
  writers: 'Adam King Feeney, Louis Russell Bell, Austin Richard Post, Kaan Gunesberk, Billy Walsh',
  singer: 'Suno Premium',
  note: '"Circles" is the fourth single from Post Malone’s third studio album. He debuted the song during his performance at Bud Light’s Dive Bar Tour in New York on August 5, 2019. The track was released on August 30, 2019.',
};

const sameOldMeDetails = {
  writers: 'Hei Thavon ft Codex',
  writtenDate: '08/06/2026',
  singer: 'Suno Premium',
  note: 'Style: 90s West Coast G-funk rap with Lao/Isan folk instruments, phin plucked lute melodies, khlui bamboo flute accents, warm saw u Thai bowed fiddle, subtle ranat ek wooden xylophone accents, male rap verses, female R&B hook, funky bassline, talkbox synth, Rhodes piano, laid-back drums, cinematic whoosh transitions, neon midnight mood, nostalgic romantic street story',
};

const heartBeatsDetails = {
  writers: 'Hei Thavon ft Codex',
  writtenDate: '01/06/2026',
  note: '"Heart beats" is about refusing to give up, facing technology and AI, even when things get tough. Even when it feels overwhelming, let passion conquer it all. Stay strong within this murky digital realm; let the heart beat like a ceremonial drum, driven by wild, crazy dreams. Suppressing your true feelings only keeps you wide awake at night. Get in close, dive right in, don’t worry about where it might lead. Apply your skills, no matter what happens. Don’t hide; there is no safe haven in this system. Just test your tools, take a chance; it’s all uncertain, but it might just be the way out.',
};

const oldShadowDetails = {
  writers: 'Hei Thavon',
  writtenDate: '25/05/2026',
  note: '"Old shadow" was translated from my original-language lyrics and composed as "Longing for Grandmother." It was inspired by seeing birds at sunset while returning home from work, evoking enduring hope, dreams through changing seasons, love, and aspirations, centered around the image of my grandmother, who passed away.',
};

const npcDetails = {
  writers: 'Hei Thavon ft Codex',
  writtenDate: '29/05/2026',
  singer: 'Suno Premium',
  note: 'I wrote "NPC" on a Friday while feeling bored at the office. I asked Codex to dial up the boredom, the sense of defeat, and the humor, really leaning into the feeling of being completely fed up.',
};

export const songs = Object.entries(audioFiles).map(([path, src]) => {
  const filename = path.split('/').pop();
  const cleanName = filename
    .replace(/\s*\([^)]*\)|\s*\[[^\]]*\]|\.mp3$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const separator = cleanName.indexOf(' - ');
  const artist = separator >= 0 ? cleanName.slice(0, separator).trim() : '';
  const title = separator >= 0 ? cleanName.slice(separator + 3).trim() : cleanName;
  const sampleLyrics = {
    'Heart beats': [
      `[Verse 1]
Digital world spins fast, got me feelin' overwhelmed
Tryin' hard to catch my breath while AI keeps changin' every day
Information floods my eyes, my mind grows tired and worn
Still I push through all the pressure, grit my teeth and carry on

[Pre-Hook]
Some days I feel so hopeless, wanna leave it all to fate
Some nights I come home exhausted, but I stay awake too late
My body's restin' quietly, but my heart still beats like war drums
Fire inside keeps burnin', never givin' up on what may come

[Hook]
Step in closer, closer, dive right into it
Let familiarity become road that leads to dreams
Use skills that I still have, fight with everything I've got
No matter how many times I fall, I'll never run away

This crazy broken system, nowhere really feels safe
But fire in my heart is still burnin' just the same
Try every tool available, learn every challengin' way
Sometimes uncertainty is where answer hides away

[Verse 2]
In this online world of endless complicated networks
Many people stop searchin' when confusion starts to hurt
I turn every mistake I make into another lesson learned
Every scar becomes a beacon, lightin' pathways through dark

[Pre-Hook]
Some days I feel so hopeless, wanna leave it all to fate
Some nights I come home exhausted, but I stay awake too late
My body's restin' quietly, but my heart still beats like war drums
Fire inside keeps burnin', never givin' up on what may come

[Hook]
Step in closer, closer, dive right into it
Let familiarity become road that leads to dreams
Use skills that I still have, fight with everything I've got
No matter how many times I fall, I'll never run away

This crazy broken system, nowhere really feels safe
But fire in my heart is still burnin' just the same
Try every tool available, learn every challengin' way
In the end, uncertainty may hide answer all along

[Bridge]
Lessons born from heartbreak still remind me every day
Every time I hit ground becomes strength that helps me rise

[Outro]
I'll remember every moment, every road I've traveled through
Reasons that kept me awake and every tear I cried
Turnin' all of it into force that drives me on
Toward dreams I've always wanted to make real someday`,
    ],
    'Old shadow': [
      `[Intro]
[Clean electric guitar arpeggios, light synth pads]

[Verse 1]
Sun sinks slowly in a gray-painted sky
Birds fly together like memories gone by
My heart once dreamed of stopping time in place
But the pulse of these feelings still remains

[Pre-Chorus]
Seasons keep turning, but I'm still standing here
My dreams drift far away, beyond what I can reach

[Chorus]
Love that's gone away still makes me cry
Every lonely night, only shadows stay behind
Birds still find their way home when the sunset fades
But someone in my heart never came back again

[Verse 2]
On rainy nights, I still listen to old songs
Letting all my longing drift away with the wind
Dreams that disappeared may never return
But my heart still remembers everything

[Bridge]
If someday I meet the one from my dreams again
I'll tell them I've missed them all along
No matter how many seasons come and go
This heart of mine will love the same

[Chorus]
Love that's gone away never left my heart
Through every lonely night, the stars still guide my way
Birds still find their way home when the sunset fades
And maybe someone in my heart will return someday

[Outro]
Maybe they'll return someday (oh-oh)
Maybe they'll return someday
[Music fades with sustained guitar notes]`,
    ],
    'On The Floor': [
      'Neon lights are painting every step',
      'City rhythms rise while hearts forget',
      'We move together through the midnight air',
      'Tonight is ours, and tomorrow can wait',
    ],
    'Old Town Road ft. Billy Ray Cyrus': [
      'Dusty roads lead toward a wider sky',
      'Open doors and engines rolling by',
      'Every mile carries a hopeful sound',
      'Still moving forward, never turning around',
    ],
    'Circles': [
      'The skyline turns beneath a silver moon',
      'Every end is waiting for a tune',
      'We keep returning to where we began',
      'Chasing the horizon hand in hand',
    ],
    'Save Your Tears': [
      'Glass reflections shimmer in the rain',
      'Quiet words dissolve into the night',
      'Hold the memory, let the echoes stay',
      'Wake tomorrow with a clearer light',
    ],
    'NPC': [
      `[Verse 1]
It's Friday, but my face still looks like Monday
Opened up my laptop, saw that workload coming my way
Third cup of coffee still can't bring me back to life
Smiling at my boss again like an NPC running scripted lines

[Pre-Chorus]
[distorted guitar swells]
The clock moves so slowly like it's frozen in place
I keep hitting save, afraid my whole life might erase
My heart already quit, only my body's still around
Sitting here and typing while my soul has left town

[Chorus]
I'm so tired, so done, I could turn into a desk
Just sit there doing nothing, free from all this mess
Friday feels like a prank designed to make me smile
New tasks keep popping up, they know I'm dying inside

I'm so tired, so done, but payday tells me "stay"
Friday at the office is a test I have to face
If I make it to five o'clock alive
Tonight I'll feel like a wizard

[Verse 2]
Afternoon meetings feel like magic spells for sleep
Gotta keep nodding along like the meaning runs deep
Ten slides later we're still talking about slide three
So I write down "sounds good" because that's all that makes sense to me

[Pre-Chorus]
The clock moves so slowly like a giant file to load
Even Wi-Fi has more energy than me on this road
My heart already quit, but my employee badge remains
So I guess I'll sit right here and do it all again

[Chorus]
I'm so tired, so done, I could turn into a desk
Just sit there doing nothing, free from all this mess
Friday feels like a prank designed to make me smile
New tasks keep popping up, they know I'm dying inside

I'm so tired, so done, but payday tells me "stay"
Friday at the office is a test I have to face
If I make it to five o'clock alive
Tonight I'll feel like a wizard

[Bridge]
If life were an Excel sheet, I'd be errors wall to wall
Must have typed my happiness formula wrong after all
[guitar feedback swell]
Wish I could hit Ctrl+Z and go back to brighter days
But HR walks right by, so I smile and say, "I'm okay"

[Final Chorus]
I'm so tired, so done, I could turn into a desk
But desks get buried under work, so maybe I should pass
Oh Friday, please just take me home tonight
Far away from every notification stabbing at my mind

I'm so tired, so done, but payday holds me tight
Friday at the office is the ultimate test of life
If I make it to the end of work today
Tonight I'll be a wizard

[Outro]
Another notification sounds...
Yeah...
Monday can wait.`,
    ],
    'Same Old Me': [
      `[Verse 1 - Male Rap] (slower, with pauses)
No need to turn back time
I wouldn't change a thing
Every scar I carry
Taught me what love really means
Some people come into my life
Just to become a song
Not everyone is meant to stay
Forever long
We had beautiful nights
We had days that fell apart
Had those "I love you"s
Echoing through our hearts
Now they're quieter than before
Still mean somethin'
Like an old cassette tape
With static when it's spinnin'

[Chorus - Female Vocal]
No need to turn back time
Just remember love was real
Let tonight's melody
Help my heart learn how to heal
Even if you don't come back
I won't blame anyone
I'll keep you in my heart
Let wind carry me on

[Verse 2 - Male Rap]
I'm still same old me
Just a little stronger now
Still got lonely nights sometimes
Wonderin' where and how
But I don't call
Don't text
Don't ask where you've been
Some kinds of love belong
Inside memories again
Road keeps goin' on
City lights still shine
Turn music way up loud
Drivin' past old signs
Not runnin' from past
Just not livin' there
Let my heart keep movin'
To its own rhythm in air

[Bridge - Male + Female]
Male:
Thank you for lovin' me
Female:
Thank you for every day
Male:
Even though it's over now
Female:
Beautiful memories stay

[Chorus - Female Vocal]
No need to turn back time
Just remember love was real
Let tonight's melody
Help my heart learn how to heal
Even if you don't come back
I won't blame anyone
I'll keep you in my heart
Let wind carry me on

[Outro]
No need to turn back time
Love was real
That's enough
For me tonight`,
    ],
  };
  return {
    artist,
    title,
    src,
    artwork: artworkByTitle.get(title.toLowerCase()),
    lyrics: sampleLyrics[title] ?? ['Sample lyrics coming soon.'],
    lyricsLabel: ['Heart beats', 'NPC', 'Old shadow', 'Same Old Me'].includes(title) ? 'LYRICS' : 'SAMPLE LYRICS',
    ...(title === 'Same Old Me'
      ? sameOldMeDetails
      : title === 'NPC'
        ? npcDetails
        : title === 'Heart beats'
          ? { ...sampleSongDetails, ...heartBeatsDetails }
          : title === 'Old shadow'
            ? { ...sampleSongDetails, ...oldShadowDetails }
            : sampleSongDetails),
  };
}).sort((first, second) => {
  const firstPosition = songOrder.indexOf(first.title);
  const secondPosition = songOrder.indexOf(second.title);
  return (firstPosition < 0 ? songOrder.length : firstPosition)
    - (secondPosition < 0 ? songOrder.length : secondPosition);
});
