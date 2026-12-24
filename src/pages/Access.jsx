import { AccessGates } from "@/components/charts/AccessGates";
import { FrontierAccess } from "@/components/charts/FrontierAccess";
import { InvitationHeadStart } from "@/components/charts/InvitationHeadStart";
import { InternalModels } from "@/components/charts/InternalModels";
import { AiResearchShare } from "@/components/charts/AiResearchShare";
import { ClaudeProgress } from "@/components/charts/ClaudeProgress";
import { PriceVsAbility } from "@/components/charts/PriceVsAbility";
import { SubscriptionAffordability } from "@/components/charts/SubscriptionAffordability";
import { WeightsVsHardware } from "@/components/charts/WeightsVsHardware";
import { LanguageTokens } from "@/components/charts/LanguageTokens";
import { AiUseItaly } from "@/components/charts/AiUseItaly";
import { AiUseMap } from "@/components/charts/AiUseMap";
import { EuCloudMarket } from "@/components/charts/EuCloudMarket";
import { RegionLag } from "@/components/charts/RegionLag";
import { UniversityModels } from "@/components/charts/UniversityModels";
import { UniversityPartners } from "@/components/charts/UniversityPartners";
import { RegionMarks } from "@/components/charts/companies";
import { Chapter, Topic } from "@/components/Chapter";
import { dotted, QuickAnswer } from "@/components/QuickAnswer";

const basePath = import.meta.env.BASE_URL;

// One idea per <p>. Closely linked sentences share it, on lines split by <br />.
// <strong> marks a name or term where it first appears, the main figure of a section, and
// the words that carry a comparison, such as "tripled" or "six times".
function Text({ children }) {
  return (
    <div class="relative space-y-3 text-sm leading-relaxed text-pretty text-ink-soft [&_strong]:text-ink">
      {children}
    </div>
  );
}

function BigNumber({ value, children }) {
  return (
    <div class="flex items-center gap-4">
      <span class="text-7xl leading-none font-bold text-ink sm:text-8xl">{value}</span>
      <div class="relative space-y-1.5 text-base leading-snug font-bold text-ink">{children}</div>
    </div>
  );
}

export function Access() {
  return (
    <Chapter
      number={4}
      title="Access: who gets to use AI"
      current="access/"
      lede={
        <>
          Minerals, chips and electricity are scarce because they are hard to produce.
          <span class="block">
            The finished AI is different: a few companies decide who can use it, where, and for how
            much.
          </span>
          <span class="block">Here the bottlenecks are socioeconomic and political.</span>
        </>
      }
    >
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border border-ink/25 px-4 py-3 text-xs text-ink-soft">
        <span class="font-bold text-ink">Colors in this chapter</span>
        <RegionMarks />
        <span>Each AI company has its own shade.</span>
        <span>
          <span class={dotted}>Dotted words</span> have a quick answer.
        </span>
      </div>

      <Topic title="Can you afford it?">
        <Text>
          <p>
            A typical AI subscription <a href="https://claude.com/pricing">costs $20 a month</a>.
          </p>
          <p>
            The <strong>median</strong> income per person is about $2,540 a month in the United
            States and $1,360 in Italy.
            <br />
            In Nigeria the median person lives on about $26 a month, so after paying for AI there
            would be <strong>$6 left</strong> for everything else.
          </p>
          <p>
            Another{" "}
            <QuickAnswer
              href="https://www.anthropic.com/supported-countries"
              answer={
                <>
                  <strong>China, Russia, Iran</strong>, Venezuela, North Korea, Syria, Cuba,
                  Belarus, Hong Kong, Kosovo and Macao
                </>
              }
            >
              <strong>1.75 billion people</strong>
            </QuickAnswer>
            , most of them in China, live where neither{" "}
            <a href="https://www.anthropic.com/supported-countries">
              <strong>Anthropic</strong>
            </a>{" "}
            nor{" "}
            <a href="https://developers.openai.com/api/docs/supported-countries">
              <strong>OpenAI</strong>
            </a>{" "}
            officially offers its service.
            <br />
            Many get in anyway. People in China use{" "}
            <a href="https://www.nbcnews.com/tech/tech-news/china-ai-chatgpt-claude-rcna588652">
              VPNs, company accounts and other work-arounds
            </a>
            , and{" "}
            <a href="https://www.chinatalk.media/p/how-to-buy-cheap-claude-tokens-in">resellers</a>{" "}
            there offer Claude for as little as <strong>a tenth</strong> of the official price.
          </p>
          <p>
            China also develops its own models, which are{" "}
            <a href={`${basePath}charts/region-lag/`}>
              <strong>five to eight months</strong> behind
            </a>{" "}
            the American ones.
            <br />
            Anthropic{" "}
            <a href="https://www.anthropic.com/news/detecting-and-preventing-distillation-attacks">
              accuses
            </a>{" "}
            three Chinese companies, <strong>DeepSeek, Moonshot and MiniMax</strong>, of using about
            24,000 fake accounts to train their models on Claude's answers.
          </p>
        </Text>
        <SubscriptionAffordability class="w-full" />
        <Text>
          <p>
            The price also depends on your language, because businesses that build AI into their own
            products pay per <strong>token</strong>, the small piece of text that a model reads.
          </p>
          <p>
            A common English word is usually one token, while words in other languages are often cut
            into several.
            <br />
            Compared with English, the two sentences below cost{" "}
            <strong>one and a half times as much</strong> in Italian, and{" "}
            <strong>almost six times as much</strong> in Amharic, a language of Ethiopia.
          </p>
        </Text>
        <LanguageTokens class="w-full" />
      </Topic>

      <Topic title="Can you use a free one instead?">
        <Text>
          <p>
            Three American companies, OpenAI, Anthropic and <strong>Google</strong>, made every
            record-breaking AI model put on sale since 2024.
            <br />
            You can pay to use their models, but you cannot have a copy.
          </p>
          <p>
            Other companies release <strong>open-weight models</strong>, which anyone can download
            for free.
            <br />
            At the four scores marked below, free AI arrived <strong>
              five to eight months
            </strong>{" "}
            after paid AI.
          </p>
        </Text>
        <FrontierAccess class="w-full" />
        <Text>
          <p>
            A free model also needs a computer with enough <strong>graphics memory</strong> to hold
            it.
            <br />
            <QuickAnswer
              href="https://research.meta.ai/blog/muse-glimmer-1-5"
              answer={
                <>
                  <strong>Muse Glimmer 1.5</strong>, made by Meta
                </>
              }
            >
              The best small one
            </QuickAnswer>{" "}
            just fits on about <strong>one gaming PC in five</strong>.
            <br />
            <QuickAnswer
              href="https://huggingface.co/moonshotai/Kimi-K3.1-Pro"
              answer={
                <>
                  <strong>Kimi K3.1 Pro</strong>, made by Moonshot, a Chinese company
                </>
              }
            >
              The best one overall
            </QuickAnswer>{" "}
            needs <strong>more memory than two servers</strong>{" "}
            <QuickAnswer
              href="https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html"
              answer={
                <>
                  <strong>Nvidia DGX H100</strong>: eight chips with 640 GB of memory in total
                </>
              }
            >
              built for AI
            </QuickAnswer>
            .
          </p>
        </Text>
        <WeightsVsHardware class="w-full" />
        <Text>
          <p>
            Among fast and cheap models, free AI is <strong>as good as paid AI</strong>.
            <br />
            Models by DeepSeek and by <strong>Mistral</strong>, a French company, score about the
            same as Anthropic's Claude Haiku 5.5, and using them online costs about the same too.
          </p>
          <p>
            Among powerful models it is <strong>still behind</strong>.
            <br />
            Kimi K3.1 Pro costs <strong>half as much</strong> as Claude Opus 5.6, but scores 14
            points less.
          </p>
        </Text>
        <PriceVsAbility class="w-full" />
      </Topic>

      <Topic title="Who ends up using it?">
        <Text>
          <p>
            About <strong>18 people in 100</strong> use AI worldwide, and{" "}
            <strong>30 in Italy</strong>.
          </p>
          <p>
            France is notably among the leaders of the Western world with 48, but the French mostly
            choose an American AI: in{" "}
            <a href="https://arcep.fr/uploads/tx_gspublication/barometre-du-numerique-edition-2026_PRESENTATION.pdf">
              a survey of June 2025
            </a>
            , <strong>63 in 100</strong> users relied mainly on ChatGPT, and <strong>only 6</strong>{" "}
            on Le Chat, made by Mistral.
          </p>
          <p>
            The United States makes the best models, but it is only at 31, about the same as Italy.
          </p>
        </Text>
        <AiUseMap class="w-full" />
        <Text>
          <p>
            In Italy, adults with a degree are <strong>five times as likely</strong> to use AI as
            those who stopped at middle school.
          </p>
        </Text>
        <AiUseItaly class="w-full" />
      </Topic>

      <Topic title="Can Europe do it alone?">
        <Text>
          <p>
            Whoever owns the computers can raise the price, change the rules or{" "}
            <QuickAnswer
              href="https://www.bloomberg.com/news/articles/2025-07-28/microsoft-suspends-services-to-rosneft-backed-india-refiner"
              answer={
                <>
                  It happened to <strong>Nayara Energy</strong>, an Indian oil company. Microsoft
                  cut off its cloud in July 2025, after the EU put sanctions on it, and later
                  restored it.
                </>
              }
            >
              switch them off
            </QuickAnswer>
            .
            <br />
            Having your own is called <strong>digital sovereignty</strong>.
          </p>
          <p>
            Europe has little of it: three American companies take about{" "}
            <strong>€70 of every €100</strong> it spends on cloud computing.
          </p>
          <p>
            From 2017 to 2024{" "}
            <QuickAnswer
              href="https://www.srgresearch.com/articles/european-cloud-providers-local-market-share-now-holds-steady-at-15"
              answer={
                <>
                  <strong>SAP and Deutsche Telekom</strong> are the largest, followed by OVHcloud,
                  Telecom Italia and Orange
                </>
              }
            >
              Europe's own companies
            </QuickAnswer>{" "}
            more than <strong>tripled</strong> their sales, but the market became{" "}
            <strong>more than six times</strong> as large.
          </p>
        </Text>
        <EuCloudMarket class="w-full" />
        <Text>
          <p>
            Europe's best models come from Mistral too, which lets anyone{" "}
            <a href="https://huggingface.co/mistralai">download many of them</a>.
          </p>
          <p>
            It reached{" "}
            <QuickAnswer
              href="https://mistral.ai/news/mistral-large-4/"
              answer={
                <>
                  <strong>Mistral Large 4</strong>, in October 2026
                </>
              }
            >
              a score of 140
            </QuickAnswer>{" "}
            <strong>almost two years</strong> after the Americans, and{" "}
            <QuickAnswer
              href="https://mistral.ai/news/mistral-5/"
              answer={
                <>
                  <strong>Mistral 5 Flash</strong>, in December 2026
                </>
              }
            >
              160
            </QuickAnswer>{" "}
            <strong>nine months</strong> after them.
            <br />
            China took between <strong>five and eight months</strong> each time.
          </p>
        </Text>
        <RegionLag class="w-full" />
        <Text>
          <p>
            Mistral still depends on <strong>Nvidia</strong>, an American company.
            <br />
            The two{" "}
            <a href="https://mistral.ai/news/mistral-5">made the model that reached 160 together</a>
            , and Mistral{" "}
            <a href="https://finance.yahoo.com/sectors/technology/articles/frances-mistral-raises-830-million-060341046.html">
              borrowed $830 million
            </a>{" "}
            to fill its data center near Paris with Nvidia's chips.
          </p>
          <p>
            Its{" "}
            <a href="https://mistral.ai/news/mistral-ai-raises-1-7-b-to-accelerate-technological-progress-with-ai">
              main investor in 2025
            </a>{" "}
            was <strong>ASML</strong>, the Dutch company whose{" "}
            <a href={`${basePath}supply-chain/`}>machines</a> every advanced chip needs.
          </p>
          <p>
            In June 2026 the <strong>European Commission</strong>{" "}
            <QuickAnswer
              href="https://digital-strategy.ec.europa.eu/en/library/proposal-cloud-and-ai-development-act-cada"
              answer={
                <>
                  <strong>Cloud and AI Development Act</strong>
                </>
              }
            >
              proposed a law
            </QuickAnswer>{" "}
            to build more data centers in Europe and help governments choose cloud services that
            Europe controls.
            <br />
            It still has to be approved.
          </p>
        </Text>
      </Topic>

      <section class="space-y-5 border-2 border-ink bg-beige/25 p-4 sm:p-6">
        <h2 class="text-xl font-bold sm:text-2xl">Universities are being left out</h2>
        <BigNumber value={0}>
          <p>
            <QuickAnswer
              href="https://epoch.ai/data/ai-models-documentation/inclusion"
              answer={
                <>
                  Epoch AI lists a model as important when it is among the best of its time, much
                  cited, much used, very expensive to train, or historic.
                </>
              }
            >
              important AI models
            </QuickAnswer>{" "}
            made by universities on their own in 2026.
          </p>
          <p>Ten years earlier it was more than one in three.</p>
        </BigNumber>
        <Text>
          <p>
            <a href="https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html">
              <strong>AlexNet</strong>
            </a>
            , the 2012 model that started the current boom, came from the University of Toronto.
          </p>
          <p>
            Universities publish what they find so that anyone can check it.
            <br />
            A company can keep its results to itself.
          </p>
        </Text>
        <UniversityModels class="w-full" />
        <Text>
          <p>
            A big reason for the fall is{" "}
            <a href="https://arxiv.org/abs/2410.23261">the price of computers</a>.
            <br />
            Even <strong>ETH Zurich</strong>, which runs{" "}
            <QuickAnswer
              href="https://www.cscs.ch/computers/alps"
              answer={
                <>
                  <strong>Alps</strong>, mostly in Lugano
                </>
              }
            >
              Switzerland's national supercomputer
            </QuickAnswer>
            , has{" "}
            <QuickAnswer
              href={`${basePath}charts/university-computers/`}
              answer={
                <>
                  <strong>Colossus 2</strong>, owned by SpaceXAI, Elon Musk's company
                </>
              }
            >
              less than 1% of the chips
            </QuickAnswer>{" "}
            in a single company's data center.
          </p>
          <p>
            Some work with a company instead, but{" "}
            <QuickAnswer
              href={`${basePath}charts/university-partners/`}
              answer={
                <>
                  <strong>
                    Tsinghua, MIT, Stanford, Washington, Berkeley, Peking, Carnegie Mellon, New
                    York, Cambridge
                  </strong>{" "}
                  and the <strong>Chinese University of Hong Kong</strong>
                </>
              }
            >
              <strong>ten universities out of 167</strong>
            </QuickAnswer>{" "}
            took part in <strong>half of all the models</strong> made this way.
          </p>
          <p>
            China's <strong>Tsinghua</strong> leads, followed by <strong>MIT</strong> and{" "}
            <strong>Stanford</strong>. Cambridge, Oxford, ETH and Harvard are among the first
            twenty.
            <br />
            Italian universities appear{" "}
            <QuickAnswer
              href="https://arxiv.org/abs/2210.13695"
              answer={
                <>
                  <strong>La Sapienza</strong> in Rome, for DiffSBDD (2022), a model that designs
                  medicines
                </>
              }
            >
              <strong>once</strong>
            </QuickAnswer>
            .
          </p>
        </Text>
        <UniversityPartners class="w-full" />
        <Text>
          <p>
            In 2026 only{" "}
            <QuickAnswer
              href="https://arxiv.org/abs/2605.02881"
              answer={
                <>
                  <strong>MolmoAct 2</strong>, which controls robots. Made by the Allen Institute
                  for AI with Amazon and universities such as Washington and Johns Hopkins
                </>
              }
            >
              <strong>one of the 119 important models</strong>
            </QuickAnswer>{" "}
            had any university among its makers.
          </p>
        </Text>
      </section>

      <Topic title="Who gets the best AI first?">
        <Text>
          <p>Some models are only for customers that the company invites.</p>
          <p>
            In April 2026 Anthropic announced{" "}
            <QuickAnswer
              href="https://www.anthropic.com/research/mythos-preview"
              answer={
                <>
                  <strong>Claude Mythos Preview</strong>
                </>
              }
            >
              an AI that is very good at finding security holes
            </QuickAnswer>{" "}
            in software, and gave it only to{" "}
            <QuickAnswer
              href="https://www.anthropic.com/news/expanding-project-glasswing"
              answer={
                <>
                  <strong>Amazon, Apple, Google, Microsoft, Nvidia</strong> and others
                </>
              }
            >
              about 50 organizations
            </QuickAnswer>
            .<br />
            It said the public would have to wait for{" "}
            <a href="https://www.anthropic.com/glasswing">better protections against misuse</a>.
          </p>
          <p>
            For <strong>three months</strong>, no AI on sale was as good at finding security holes.
          </p>
        </Text>
        <InvitationHeadStart class="w-full" />
      </Topic>

      <section class="space-y-5 border-2 border-ink bg-beige/25 p-4 sm:p-6">
        <h2 class="text-xl font-bold sm:text-2xl">The newest AI stays inside</h2>
        <BigNumber value={8}>
          <p>is the number of Anthropic's newest internal model.</p>
          <p>
            Only number 3 is known to have{" "}
            <QuickAnswer
              href="https://www.anthropic.com/claude-fable-and-mythos-5-2"
              answer={
                <>
                  <strong>Claude Mythos 5.2</strong>, on 9 November 2026
                </>
              }
            >
              become a product
            </QuickAnswer>
            .
          </p>
        </BigNumber>
        <Text>
          <p>
            Anthropic uses its new models before anyone can buy them, and some never go on sale.
          </p>
          <p>
            It <a href="https://www.anthropic.com/dec-2026-alignment-risk-update">writes</a> that
            number 7 is "substantially more capable" than Claude Fable 5.2, at that time the best
            Claude on sale.
            <br />
            It <a href="https://www.anthropic.com/dec-2026-aird-risk-update">does not plan</a> to
            release number 7.
          </p>
        </Text>
        <InternalModels class="w-full" />
        <Text>
          <p>Inside the company, these models help build the next ones.</p>
          <p>
            In February 2026 there was <strong>almost no</strong> research at Anthropic where AI did
            most of the work.
            <br />
            By late November AI did most of the work in <strong>half</strong> of it, and wrote
            nearly all the code.
          </p>
        </Text>
        <AiResearchShare class="w-full" />
        <Text>
          <p>Anthropic's models are also improving faster.</p>
          <p>
            <strong>METR</strong>, an independent research group that was let in to check,{" "}
            <a href="https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/">
              estimates
            </a>{" "}
            that they now improve <strong>about twice as fast</strong> as before October 2025, and
            that most of the extra speed probably comes from using AI.
            <br />
            The real figure, it says, could be as low as 1.3 times or as high as 3.
          </p>
          <p>
            The public can check only part of this.
            <br />
            METR saw internal data, but Anthropic had the right to cut anything confidential from
            the published report.
          </p>
          <p>
            It cut most of the evidence that METR calls the most informative, such as how fast
            Anthropic's algorithms are improving, what goes into its research, and forecasts for
            future models.
          </p>
          <p>
            Anthropic said the details "could accelerate other AI developers".
            <br />
            METR writes that the public now has to rely on its judgment "much more than would be
            ideal".
          </p>
        </Text>
        <ClaudeProgress class="w-full" />
        <p class="border-t border-ink/25 pt-3 text-xs leading-relaxed text-ink-soft">
          This section is about Anthropic because it publishes these figures. OpenAI, Google and the
          others may work the same way, but we do not have their numbers.
        </p>
      </section>

      <Topic title="Who decides?">
        <Text>
          <p>
            The first two rows need a computer or money.
            <br />
            For the next three the company chooses who may use them, and the last one is closed to
            every customer.
          </p>
        </Text>
        <AccessGates class="w-full" />
        <Text>
          <p>
            Anthropic{" "}
            <a href="https://www.anthropic.com/news/expanding-safeguards-ai-research">says</a> it
            keeps the last one to itself to stop dangerous AI from spreading, keep progress under
            human control, and keep China from catching up.
          </p>
          <p>
            <a href="https://www.cnbc.com/2026/12/20/anthropic-ai-claude.html">Critics</a> say this
            will slow down legitimate research and put more power in the hands of a few companies.
            <br />
            Anthropic itself{" "}
            <a href="https://www.anthropic.com/news/expanding-safeguards-ai-research">
              writes
            </a>{" "}
            that "people might reasonably object that we're keeping a capability for ourselves".
          </p>
        </Text>
      </Topic>
    </Chapter>
  );
}
