-- Broadsheet, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists broadsheet;
grant usage on schema broadsheet to anon, authenticated, service_role;

create table broadsheet.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 12),
  -- Nobody's: the magazine's own. Somebody's: only they see it, because this is a sample magazine.
  owner_id uuid default auth.uid() references auth.users (id) on delete cascade,
  art text not null check (art in ('chair', 'key', 'spoon', 'umbrella', 'lamp', 'kettle', 'stairs', 'door')),
  section text not null check (section in ('home', 'table', 'street')),
  title text not null default '' check (char_length(title) <= 120),
  title_ar text,
  byline text not null default '' check (char_length(byline) <= 80),
  byline_ar text,
  standfirst text not null default '' check (char_length(standfirst) <= 300),
  standfirst_ar text,
  -- Paragraphs with an empty line between them; "## " before a heading, "> " before a quote.
  body text not null default '' check (char_length(body) <= 20000),
  body_ar text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  updated_at timestamptz not null default clock_timestamp(),
  constraint ready_to_print check (status = 'draft' or (published_at is not null and title <> '' and standfirst <> '' and body <> ''))
);
create table broadsheet.letters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references broadsheet.stories (id) on delete cascade,
  -- Nobody's: printed. Somebody's: they see it while it waits for the editor.
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  name_ar text,
  body text not null check (char_length(body) between 1 and 1000),
  body_ar text,
  sent_at timestamptz not null default clock_timestamp()
);
create table broadsheet.kept (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  story_id uuid not null references broadsheet.stories (id) on delete cascade,
  kept_at timestamptz not null default clock_timestamp(),
  primary key (user_id, story_id)
);
create index stories_owner_idx on broadsheet.stories (owner_id);
create index letters_story_idx on broadsheet.letters (story_id);
create index letters_user_idx on broadsheet.letters (user_id);
create index kept_story_idx on broadsheet.kept (story_id);

alter table broadsheet.stories enable row level security;
alter table broadsheet.letters enable row level security;
alter table broadsheet.kept enable row level security;
grant select on broadsheet.stories, broadsheet.letters to anon, authenticated;
grant insert (art, section, title, byline, standfirst, body), update (art, section, title, byline, standfirst, body, status), delete on broadsheet.stories to authenticated;
grant insert (story_id, name, body), delete on broadsheet.letters to authenticated;
grant select, delete, insert (story_id) on broadsheet.kept to authenticated;
grant all on all tables in schema broadsheet to service_role;
create policy "Anyone can read the magazine" on broadsheet.stories for select to anon using (owner_id is null and status = 'published');
create policy "Writers also see their own" on broadsheet.stories for select to authenticated using ((owner_id is null and status = 'published') or owner_id = (select auth.uid()));
create policy "People write" on broadsheet.stories for insert to authenticated with check (owner_id = (select auth.uid()) and status = 'draft');
create policy "Writers change their own" on broadsheet.stories for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Writers throw away their own" on broadsheet.stories for delete to authenticated using (owner_id = (select auth.uid()));
create policy "Printed letters are for everyone" on broadsheet.letters for select to anon using (user_id is null);
create policy "People also see the ones they sent" on broadsheet.letters for select to authenticated using (user_id is null or user_id = (select auth.uid()));
create policy "People write in" on broadsheet.letters for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from broadsheet.stories s where s.id = story_id));
create policy "People take a letter back" on broadsheet.letters for delete to authenticated using (user_id = (select auth.uid()));
create policy "People have their own pile" on broadsheet.kept for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- The date on a story is the day it was first printed.
create function broadsheet.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.owner_id is not null and (select count(*) from broadsheet.stories s where s.owner_id = new.owner_id) >= 50 then
      raise exception 'too_many' using errcode = 'P0001';
    end if;
    return new;
  end if;
  new.updated_at := clock_timestamp();
  if new.status = 'published' and old.status = 'draft' then new.published_at := coalesce(old.published_at, now()); end if;
  return new;
end $$;
create trigger stories_stamp before insert or update on broadsheet.stories for each row execute function broadsheet.stamp();

-- A desk in the newsroom with work on it.
create function broadsheet.fill_demo(language text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  is_ar boolean := language = 'ar';
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if exists (select 1 from broadsheet.stories s where s.owner_id = me) then return; end if;
  insert into broadsheet.stories (owner_id, art, section, title, byline, standfirst, body, status, published_at, updated_at)
  select me, d.art, d.section, case when is_ar then d.title_ar else d.title_en end, case when is_ar then 'مكتبك' else 'Your desk' end,
    case when is_ar then d.stand_ar else d.stand_en end, case when is_ar then d.body_ar else d.body_en end, d.status, case when d.status = 'published' then now() - interval '2 hours' end, now() - d.age
  from (values
    ('door', 'home', 'The door that needs a shoulder', 'الباب اللي عايز كتف', 'In wet weather it sticks. In dry weather we miss it.', 'في الرطوبة بيزنق. وفي الجفاف بيوحشنا.',
      E'Every November our back door swells, and for five months the whole family opens it the same way: hand low, shoulder in, a small breath out.\n\n## A family gesture\n\nMy brother did it to a door in Lisbon once. It wasn’t stuck. He nearly fell into a bakery.\n\n> You can move out of a house and still open its doors.',
      E'كل نوفمبر الباب الورّاني بيكبر، وخمس شهور العيلة كلها بتفتحه بنفس الطريقة: الإيد واطية، والكتف جوه، ونفس صغير.\n\n## حركة العيلة\n\nأخويا عملها مرة مع باب في لشبونة. ما كانش مزنوق. كان هيقع جوه فرن.\n\n> ممكن تسيب البيت وتفضل تفتح أبوابه.', 'published', interval '2 hours'),
    ('kettle', 'table', 'Who fills it?', 'مين بيملاه؟', 'In every shared kitchen, one person fills the kettle for the next one. We are looking for them.', 'في كل مطبخ مشترك، فيه واحد بيملا البراد للي بعده. وإحنا بندوّر عليه.',
      E'It is always full when you arrive. You have never once wondered about it.\n\n## Notes\n\nAsk at the fire station. Ask the night shift. Try leaving it empty for a day and see who says something.',
      E'دايمًا مليان لما توصل. وعمرك ما سألت نفسك ليه.\n\n## ملاحظات\n\nاسأل في المطافي. اسأل شيفت الليل. جرّب تسيبه فاضي يوم وشوف مين هيقول حاجة.', 'draft', interval '1 day'),
    ('umbrella', 'street', 'Letters from umbrella number 14', 'رسايل من الشمسية رقم 14', '', '', '', '', 'draft', interval '3 days')
  ) as d (art, section, title_en, title_ar, stand_en, stand_ar, body_en, body_ar, status, age);
end $$;
revoke execute on all functions in schema broadsheet from public, anon;
grant execute on function broadsheet.fill_demo(text) to authenticated;

insert into broadsheet.stories (slug, art, section, title, title_ar, byline, byline_ar, standfirst, standfirst_ar, body, body_ar, status, published_at) values
  ('the-chair-nobody-chooses', 'chair', 'home', 'The chair nobody chooses', 'الكرسي اللي محدش بيختاره', 'Tobias Renn', 'توبياس رين', 'Every table has one. It wobbles, or it faces the wall. A short defence of the worst seat in the house.', 'كل ترابيزة فيها واحد. يا بيتهز، يا وشّه للحيطة. دفاع قصير عن أسوأ كرسي في البيت.', 'In my grandfather’s kitchen there were five good chairs and one that had come from a school. It was too low. Whoever arrived last got it, and spent dinner with their chin near the soup.

## The view from below

I sat in it a great deal, being the youngest, and I can report that the low chair has the best view of any table. You see hands. You see who passes the salt before being asked. You see feet.

> A good chair makes you forget it. A bad one makes you look around.

When the kitchen was finally cleared, the five good chairs went to five good homes. Nobody wanted the sixth, so I took it. It is in my hallway now. Everyone who sits in it to tie their shoes stays a minute longer than they meant to.', 'في مطبخ جدي كان فيه خمس كراسي كويسين وواحد جاي من مدرسة. كان واطي زيادة. اللي ييجي آخر واحد ياخده، ويقضي العشا ودقنه جنب الشوربة.

## المنظر من تحت

قعدت عليه كتير، عشان كنت الأصغر، وأقدر أقول إن الكرسي الواطي عنده أحسن منظر في أي ترابيزة. بتشوف الإيدين. بتشوف مين بيناول الملح قبل ما حد يطلبه. بتشوف الرجلين.

> الكرسي الكويس بينسّيك نفسه. والوحش بيخليك تبص حواليك.

لما المطبخ اتفضّى في الآخر، الخمس كراسي الكويسين راحوا لخمس بيوت كويسة. محدش عاز السادس، فأخدته. هو دلوقتي في الطرقة عندي. وكل اللي بيقعد عليه يربط جزمته بيقعد دقيقة زيادة عن اللي كان ناويها.', 'published', now() - interval '1 days'),
  ('a-key-for-every-door-you-left', 'key', 'home', 'A key for every door you’ve left', 'مفتاح لكل باب سبته', 'Karim Salah', 'كريم صلاح', 'Why do we keep keys to places we can’t go back to? We asked a locksmith, and emptied our own drawer.', 'ليه بنحتفظ بمفاتيح أماكن مش هنرجعها؟ سألنا صنايعي مفاتيح، وفضّينا الدرج بتاعنا.', 'There are eleven keys in the bowl by my door, and three of them open something. The locksmith on Reed Street says that’s about average.

## What he sees

People bring him old keys and ask what they are for. He can usually tell: a gate, a bicycle, a flat from the seventies. “They don’t want it copied,” he says. “They want it recognised.”

> A key is the smallest building you will ever own.

He has a drawer too. In it is the key to a shop that burned down in 1994. He opened that door every morning for nine years, and his hand, he says, still knows which way it turned.', 'فيه حداشر مفتاح في الطبق اللي جنب بابي، وتلاتة منهم بس بيفتحوا حاجة. الصنايعي اللي في شارع القصب بيقول ده تقريبًا المتوسط.

## اللي بيشوفه

الناس بتجيب له مفاتيح قديمة وتسأل دي بتاعة إيه. وغالبًا بيعرف: بوابة، عجلة، شقة من السبعينات. «مش عايزين نسخة»، بيقول، «عايزين حد يعرفه.»

> المفتاح أصغر مبنى هتمتلكه في حياتك.

هو كمان عنده درج. فيه مفتاح محل اتحرق سنة 1994. فتح الباب ده كل يوم الصبح تسع سنين، وبيقول إن إيده لسه فاكرة كان بيلف لأنهي ناحية.', 'published', now() - interval '5 days'),
  ('in-praise-of-the-bent-spoon', 'spoon', 'table', 'In praise of the bent spoon', 'في مدح المعلقة المعووجة', 'Matteo Gallo', 'ماتيو غالو', 'It came with nothing and matches nothing. It is also the one you reach for.', 'ما جتش مع طقم ومش لايقة على حاجة. وهي برضه اللي إيدك بتروح لها.', 'Open the drawer without looking and take out a spoon. Now look at it. If you are like most of the forty people we tried this on, you are holding the odd one.

## Forty drawers

We went from kitchen to kitchen for a week. In thirty-one of them the favourite was older than the kitchen. Nobody could say where it had come from. “It was here,” said a man in a brand new house.

> Sets are for guests. The odd spoon is for you.

A cutlery maker told us why, a little sadly. New spoons are pressed to fit every mouth. An old one has been stirred, scraped and dropped until it fits only yours.', 'افتح الدرج من غير ما تبص وطلّع معلقة. دلوقتي بص لها. لو إنت زي معظم الأربعين واحد اللي جربنا معاهم، يبقى في إيدك المختلفة.

## أربعين درج

لفّينا من مطبخ لمطبخ أسبوع. في واحد وتلاتين منهم، المعلقة المفضلة كانت أقدم من المطبخ. ومحدش عرف جت منين. «كانت هنا»، قال راجل في بيت لسه جديد.

> الأطقم للضيوف. والمعلقة المختلفة ليك.

واحد بيصنع معالق قال لنا السبب، وهو زعلان شوية. المعالق الجديدة مكبوسة عشان تناسب أي بُق. والقديمة اتقلّب بيها واتكحت بيها ووقعت لحد ما بقت تناسبك إنت بس.', 'published', now() - interval '9 days'),
  ('umbrellas-belong-to-everyone', 'umbrella', 'street', 'Umbrellas belong to everyone', 'الشماسي بتاعة الكل', 'Henrik Moll', 'هنريك مول', 'You have never bought the one you’re holding. An investigation into the only object that nobody steals and everybody takes.', 'عمرك ما اشتريت اللي في إيدك. تحقيق في الحاجة الوحيدة اللي محدش بيسرقها والكل بياخدها.', 'The lost property office at the central station keeps nine hundred umbrellas. Last year sixty people came to ask for one. Fifty-two of them left with a different umbrella from the one they had lost, and were perfectly happy.

## The great circulation

An umbrella left in a café is picked up by someone caught in the rain, who leaves it on a bus, where it waits. Nobody in this story is a thief. The umbrella is simply on its way.

> Ownership is something that happens to other objects.

We tied a small label to twenty black umbrellas and left them around the city in October. By spring, three had come back to within a street of where they began.', 'مكتب المفقودات في المحطة الرئيسية عنده تسعمية شمسية. السنة اللي فاتت ستين واحد جم يسألوا على شمسيتهم. اتنين وخمسين منهم مشيوا بشمسية غير اللي ضاعت، ومبسوطين جدًا.

## الدورة الكبيرة

شمسية اتنست في كافيه، ياخدها واحد المطرة مسكته، وينساها في أتوبيس، وتستنى هناك. محدش في القصة دي حرامي. الشمسية بس في طريقها.

> الملكية دي حاجة بتحصل لحاجات تانية.

ربطنا كارت صغير في عشرين شمسية سودا وسبناهم في البلد في أكتوبر. وعلى الربيع، تلاتة منهم رجعوا على بعد شارع من مكان ما بدأوا.', 'published', now() - interval '13 days'),
  ('the-lamp-that-stays-on', 'lamp', 'street', 'The lamp that stays on', 'اللمبة اللي بتفضل منوّرة', 'Anton Weiss', 'أنطون فايس', 'On the fourth floor of an office block, one desk lamp has been lit every night since March. We went up to see.', 'في الدور الرابع في مبنى مكاتب، فيه لمبة مكتب منوّرة كل ليلة من مارس. طلعنا نشوف.', 'You can see it from the bridge. The whole building goes dark at eight, floor by floor, and then there is just the one.

## Fourth floor, by the window

We had theories: a workaholic, a ghost, a forgotten switch. The night porter laughed at all of them and took us up in the lift. The desk is empty. The lamp is his.

> “People walk home along the river,” he said. “I thought somebody should be up.”

He turns it on at eight and off at six. It uses, we worked out, about as much electricity in a month as boiling one kettle a day. Nobody has ever asked him about it. Now you know as well, and we’d like you not to say anything.', 'تقدر تشوفها من الكوبري. المبنى كله بيضلّم الساعة تمانية، دور ورا دور، وبعدين بتفضل واحدة بس.

## الدور الرابع، جنب الشباك

كان عندنا نظريات: واحد مدمن شغل، عفريت، مفتاح اتنسي. حارس الليل ضحك عليها كلها وطلّعنا بالأسانسير. المكتب فاضي. واللمبة بتاعته هو.

> «الناس بتروّح ماشية جنب النهر»، قال. «قلت لازم حد يبقى صاحي.»

بيولّعها تمانية ويطفيها ستة. وحسبناها: بتاخد كهربا في الشهر قد ما براد شاي بيغلي مرة في اليوم. ومحدش سأله عليها قبل كده. دلوقتي إنت كمان عارف، ويا ريت ما تقولش لحد.', 'published', now() - interval '17 days'),
  ('how-a-kettle-learned-to-whistle', 'kettle', 'table', 'How the kettle learned to whistle', 'البراد اتعلم يصفّر إزاي', 'Jonas Fell', 'يوناس فيل', 'It took two hundred years, one retired railwayman and a very bad cup of tea.', 'خدت ميتين سنة، وعامل سكة حديد على المعاش، وكوباية شاي وحشة جدًا.', 'For most of its life the kettle was silent. You put it on, you went away, and you came back to a dry pot and a smell.

## A small train

The story we like best, and can’t fully prove, is about a railwayman who fitted the whistle of a toy engine to his spout because he kept falling asleep. His neighbours complained. Then they asked for one each.

> It is the only machine in the house that calls you.

Whistling is just steam in a hurry, forced through two small holes. Engineers worked out exactly how in 2013. Until then, for all those mornings, nobody had really known why it sang.', 'معظم عمره البراد كان ساكت. تحطه على النار، وتمشي، وترجع تلاقي حلة ناشفة وريحة.

## قطر صغير

القصة اللي بنحبها أكتر، ومش قادرين نثبتها بالكامل، عن عامل سكة حديد ركّب صفارة قطر لعبة في بزبوز براده عشان كان بينام. الجيران اشتكوا. وبعدين كل واحد طلب واحدة.

> دي المكنة الوحيدة في البيت اللي بتنده عليك.

الصفير ما هو إلا بخار مستعجل، بيعدي من خرمين صغيرين. المهندسين فهموا إزاي بالظبط سنة 2013. ولحد ساعتها، في كل الصباحات دي، محدش كان عارف بجد هو بيغني ليه.', 'published', now() - interval '21 days'),
  ('thirteen-steps', 'stairs', 'home', 'Thirteen steps', 'تلتاشر سلمة', 'Samuel Oduya', 'صامويل أودويا', 'Your feet know how many there are. You don’t. We asked a hundred people to count their own stairs from memory.', 'رجلك عارفة هما كام. إنت لأ. طلبنا من مية واحد يعدوا سلالم بيتهم من الذاكرة.', 'You have climbed them eight or nine thousand times. How many are there?

## Six out of a hundred

Six people out of a hundred knew. The rest guessed, went home, counted, and sent us messages in capital letters. One man had lived with fourteen steps for thirty years and would have sworn, he wrote, on his mother’s life, that there were twelve.

> The body keeps its own accounts, and doesn’t show them to you.

Try it in the dark, though, and there’s no question. The foot goes out for a step that isn’t there and stops, a hair above the floor. It has known all along. It just never thought you’d ask.', 'طلعتهم تمن تسع آلاف مرة. هما كام؟

## ستة من مية

ستة من مية عرفوا. الباقي خمّن، وروّح، وعدّ، وبعت لنا رسايل كلها علامات تعجب. واحد عايش مع أربعتاشر سلمة بقاله تلاتين سنة، وكتب إنه كان هيحلف بحياة أمه إنهم اتناشر.

> الجسم عنده حساباته، ومش بيوريها لك.

بس جربها في الضلمة، ومش هيبقى فيه سؤال. الرجل بتتمد لسلمة مش موجودة وتقف، على شعرة من الأرض. كانت عارفة من الأول. بس ما افتكرتش إنك هتسأل.', 'published', now() - interval '25 days'),
  ('a-door-is-a-verb', 'door', 'street', 'A door is a verb', 'الباب فعل مش اسم', 'Elias Brandt', 'إلياس برانت', 'Push, pull, hold, slam, leave open. We stood by one door for a whole day and wrote down everything it did.', 'زق، شد، امسك، ارزع، سيبه مفتوح. وقفنا جنب باب واحد يوم كامل وكتبنا كل اللي عمله.', 'The door belongs to a post office. It is green, heavier than it looks, and opens the way you don’t expect.

## 08:00 to 18:00

It was opened 612 times. In 214 of those, somebody looked back first to see if anyone was coming. It was held for prams, parcels, a cello, and once for nobody at all: an old man held it for some time, then nodded, and let it go.

> Nobody is taught how long to hold a door. Everybody knows when it was too long.

At six the clerk pulled it shut, pushed it once to make sure, and then, the way you would with a horse, gave it a pat.', 'الباب بتاع مكتب بريد. أخضر، وأتقل من شكله، وبيفتح عكس ما إنت متوقع.

## من 08:00 لـ 18:00

اتفتح 612 مرة. في 214 منهم، حد بص وراه الأول يشوف فيه حد جاي ولا لأ. اتمسك لعربيات أطفال، وطرود، وتشيلو، ومرة لمحدش خالص: راجل كبير مسكه شوية، وهز راسه، وسابه.

> محدش بيعلّمنا نمسك الباب قد إيه. بس الكل عارف إمتى بقى زيادة.

الساعة ستة الموظف شدّه، وزقّه مرة عشان يتأكد، وبعدين، زي ما تعمل مع حصان، طبطب عليه.', 'published', now() - interval '29 days');
insert into broadsheet.letters (story_id, user_id, name, name_ar, body, body_ar, sent_at)
select s.id, null, l.name, l.name_ar, l.body, l.body_ar, now() - l.age * interval '1 day' from (values
  ('the-chair-nobody-chooses', 'Peter, Ghent', 'بيتر، خنت', 'Ours is a stool. My son has just told me he fights his brother for it.', 'عندنا كرسي مطبخ من غير ضهر. ابني لسه قايل لي إنه بيتخانق مع أخوه عليه.', 1),
  ('umbrellas-belong-to-everyone', 'Omar, Alexandria', 'عمر، إسكندرية', 'I have number 14. It is a good umbrella. I will leave it by the tram tomorrow.', 'معايا رقم 14. شمسية كويسة. هسيبها جنب الترام بكرة.', 2),
  ('thirteen-steps', 'Lars, Aarhus', 'لارس، آرهوس', 'SEVENTEEN. I said fifteen. I have lived here since 1988.', 'سبعتاشر!! وأنا قلت خمستاشر. ساكن هنا من 1988.', 3),
  ('in-praise-of-the-bent-spoon', 'Victor, Porto', 'فيكتور، بورتو', 'Mine says “Property of the Railway”. I have never worked for the railway.', 'بتاعتي مكتوب عليها «ملك السكة الحديد». وأنا عمري ما اشتغلت في السكة الحديد.', 4)
) as l (slug, name, name_ar, body, body_ar, age) join broadsheet.stories s on s.slug = l.slug;
