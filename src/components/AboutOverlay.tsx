import React, { useCallback, useEffect, useRef, useState } from 'react'

interface AboutOverlayProps {
  onClose: () => void
}

const AboutOverlay: React.FC<AboutOverlayProps> = ({ onClose }) => {
  const contentRef = useRef<HTMLDivElement>(null)
  const [showFade, setShowFade] = useState(false)

  const updateFade = useCallback(() => {
    const el = contentRef.current
    if (!el) return
    setShowFade(el.scrollTop + el.clientHeight < el.scrollHeight - 8)
  }, [])

  useEffect(() => {
    updateFade()
    window.addEventListener('resize', updateFade)
    return () => window.removeEventListener('resize', updateFade)
  }, [updateFade])

  return (
    <div className='welcome-screen fade-in'>
      <div className='welcome-container'>
        <h2 className='title'>About This Game</h2>
        <div className='scroll-fade-wrapper'>
          <div
            className='welcome-content'
            ref={contentRef}
            onScroll={updateFade}
          >
          <p>
            I&apos;ve had for a long time a vague notion that I found hard to
            describe, so I made a game to illustrate it. As best I can
            summarize, my point(s) are:
          </p>
          <ol>
            <li>
              There is no knowable meta-strategy for the most challenging
              problems in life.
            </li>
            <li>All good advice is bad advice for somebody.</li>
            <li>All successful people just got lucky.</li>
          </ol>
          <p>
            Let me elaborate. Some challenges in life, like calculus or hitting
            free throws, can be learned, and the student can be reasonably
            expected to be successful. These things can also be practiced
            multiple times, and one can directly learn from the experience of
            experts. But there are also harder problems in life. I&apos;m
            thinking about business, war, politics, and romance. These
            can&apos;t be practiced the same way free throws can because after
            each decision, time passes and the rules change. Technologies
            change the landscape of war and business; subsequent generations
            don&apos;t vote like the last; and every partner is different.
            Moreover, you don&apos;t get that many chances to make these big
            decisions and experimentally learn from them. To top it off, every
            test or experiment is complicated by a good dose of random chance.
          </p>
          <p>
            I&apos;ve thought about the most distilled way to illustrate this
            kind of difficulty. The first thing I thought of was the
            multi-armed bandit (MAB) problem. In MAB there is a slot machine
            with N arms, each with different unknown payoff odds. The player
            gets a fixed number of turns to get the highest cumulative payout.
            Each turn they can pull one arm and see the payout. The more they
            play an arm, the more they learn about the odds for that arm. The
            player needs to decide each turn whether to play the arm with the
            highest expected payoff based on their current estimate or try
            another arm to better learn its odds. This is a good analogy for
            why large-scale life problems are so hard, because there&apos;s
            often an exploration/exploitation trade-off when choosing romantic
            partners or jobs or scouting enemies or trying campaign strategies.
          </p>
          <p>
            You&apos;re probably thinking about optimal play strategies for MAB
            right now. And there&apos;s been a lot written on the topic. Maybe
            you&apos;d use regret minimization or Thompson sampling. But I am
            just going to remind you that if you look at the leaderboard for
            the MAB game, the top scores are all going to come from people
            whose horoscope told them to pull lever B every turn and they got
            lucky. That&apos;s kinda depressing when you did all your math
            right. But still, the top player who kept pulling B just guessed.
            He didn&apos;t <i>know</i>. You can get the right answer and not
            learn any new information. Likewise, if there are 3 levers and you
            only get 2 turns, then the answer isn&apos;t even <i>knowable</i>.
            Your posterior is going to be about as flat as your prior even in
            the best-case scenario.
          </p>
          <p>
            Ok well, the sophisticated Bayesian strategies are certainly better
            on average. So you play your preferred strategy confident in the
            knowledge that you&apos;re at least less wrong than people who
            didn&apos;t do the thinking.
          </p>
          <p>
            But here&apos;s the next wrinkle: What if after you&apos;re done
            playing, I tell you that the payoff of one of the levers is not an
            independent and identically distributed random number but instead
            proportional to the number of times you pressed one of the other
            levers? So your very sophisticated explore/exploit strategy was
            incredibly suboptimal.
          </p>
          <p>
            &quot;Wait, that&apos;s not fair! You changed the rules on
            me.&quot; Well, yes, but the rules change all the time when it
            comes to big life challenges like war, business, etc. Is your
            business strategy going to work post-COVID? Do your cavalry tactics
            work with tanks? If this worked with my ex, will it work with my
            new partner? Could you figure out that you were playing the wrong
            game in time, before the game ends? The natural sciences are
            starting to look relatively easy in comparison, because at least
            the laws of nature stay the same while you try to figure them out
            and you know you can trust what generations in the past have
            learned.
          </p>
          <p>
            What you need is a meta-strategy: an approach to figuring out what
            the rules of the game even are before you develop a strategy that
            you can use for making choices.
          </p>
          <p>
            Of course, we&apos;re not in this game alone. Other people have
            done the work of figuring out what game is being played and what
            meta-strategy works, and they pass on that knowledge. In life, this
            is called advice. Even simple advice can be incredibly helpful in
            games like these because it allows you to focus on strategy and not
            meta-strategy, which usually takes a lot of trial and error. Advice
            like letting you know that the MAB payoffs are or aren&apos;t
            independent of what turn you&apos;re on massively narrows the
            search space. You still need to implement the advice into a more
            coherent strategy and actually use that strategy to make decisions.
            But you can get much further much faster with the right advice.
          </p>
          <p>
            The catch with advice is that the world, and especially the
            Internet, is full of conflicting advice. In my experience a lot of
            the discord online comes from advice intended for one kind of
            person being heard by another. &quot;Work hard&quot; is generally
            good advice, but not for someone who is so dedicated to their
            corporate job they neglect their family. &quot;Experiment with new
            ideas&quot; is good general advice, but history has shown that its
            application to education policy can have detrimental effects.
            &quot;Follow your passions&quot; is great advice for someone in the
            2010s interested in AI, but perhaps not for someone considering
            massive student loans for a performing arts degree. I imagine this
            is why many wise men in history (e.g. Socrates, Epictetus, Jesus)
            preferred to teach in person instead of writing down their wisdom.
            There is little that is good advice for everyone through the ages
            and still specific enough to be useful.
          </p>
          <p>
            So the MAB isn&apos;t quite insidious enough of a game to be a good
            analogy for the hard challenges in life. So I made my own game
            called <i>Knowable</i>. In the first part of the game, you play 12
            levels where each level is a MAB-like game with unknown rules.
            You&apos;re given a single piece of advice from a successful person
            in history to help you. Once you know the rules the strategy is
            easy, but you only get 12 turns to get the highest score you can.
          </p>
          <p>
            In the second part of the game you replay the same levels in a
            random order, but you&apos;re not told which you are playing. You
            need to figure out which advice applies to your situation, much
            like you do in the real world. In the third part, you play the same
            12 levels again but with added noise in the payoff to reflect the
            probabilistic nature of life and the original MAB inspiration. I
            wrote the thing and I still don&apos;t feel particularly good at
            part 3.
          </p>
          <p>
            My game is a fixed game, and it does have an optimal meta-strategy
            that you could find after a few playthroughs and making some
            tables. However, each level is an analogy for a full life. Could
            you find the meta-strategy if you only got to play once? What about
            playing one level in part 3 with randomness thrown in? Is the
            optimal meta-strategy even knowable with that little information?
          </p>
          <p>
            If someone has a meta-strategy for life, like some version of
            rationality or a particular philosophy that they believe in, they
            might be right. They might be absolutely right, and they might be
            able to prove it beyond what is explainable by chance. They might
            have started and sold multiple tech companies. They might have
            marched through the Alps and repeatedly crushed Roman armies twice
            their size. And yet still, I think they are on some level just as
            lucky as the guy who keeps pressing lever B on the MAB and topping
            the leaderboard. Not actually knowing, just lucky.
          </p>
          <p>
            The source code is available on{' '}
            <a
              href='https://github.com/mbrehove/knowable'
              target='_blank'
              rel='noopener noreferrer'
            >
              GitHub
            </a>
            .
          </p>
          <p>
            Special thanks to Claude, Gemini, and ChatGPT, without which I
            would&apos;ve had to actually learn web development.
          </p>
          </div>
          <div
            className={`scroll-fade ${showFade ? 'visible' : ''}`}
            aria-hidden='true'
          />
        </div>
        <div className='button-container'>
          <button onClick={onClose} autoFocus>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default AboutOverlay
