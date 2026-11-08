function calculateStreak(events) {
  if (!events || events.length === 0) return { current: 0, longest: 0, totalActiveDays: 0 };

  const daySet = new Set();
  events.forEach((e) => {
    const key = e.created_at?.slice(0, 10);
    if (key) daySet.add(key);
  });

  const sortedDays = [...daySet].sort();
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  let currentStreak = 0;
  if (daySet.has(today) || daySet.has(yesterday)) {
    const checkDate = daySet.has(today) ? new Date() : new Date(Date.now() - 86400000);
    while (true) {
      const key = checkDate.toISOString().slice(0, 10);
      if (daySet.has(key)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  let longestStreak = 0;
  let streak = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diff = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      streak++;
    } else {
      longestStreak = Math.max(longestStreak, streak);
      streak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, streak);

  return { current: currentStreak, longest: longestStreak, totalActiveDays: daySet.size };
}

function calculateProfileScore(repos, totalStars, totalForks, user, events) {
  let score = 0;

  score += Math.min(repos.length * 2, 30);
  score += Math.min(totalStars * 0.5, 25);
  score += Math.min(totalForks * 0.3, 10);
  score += Math.min(user.followers * 0.2, 15);

  const daysSinceCreation = (Date.now() - new Date(user.created_at)) / (1000 * 60 * 60 * 24);
  if (daysSinceCreation > 365) score += 5;
  if (daysSinceCreation > 730) score += 5;

  const streak = calculateStreak(events);
  if (streak.current >= 3) score += 5;
  if (streak.longest >= 7) score += 5;

  const uniqueDays = streak.totalActiveDays;
  if (uniqueDays >= 30) score += 5;
  if (uniqueDays >= 100) score += 5;

  return Math.min(Math.round(score), 100);
}

function getScoreLabel(score) {
  if (score >= 90) return "Efsanevi";
  if (score >= 75) return "Mükemmel";
  if (score >= 60) return "İyi";
  if (score >= 40) return "Gelişiyor";
  if (score >= 20) return "Başlangıç";
  return "Yeni başlayan";
}

function getAdvancedAIAnalysis(user, repos, totalStars, languages, totalRepos, streak) {
  const analysis = [];
  const accountAge =
    (new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24 * 365);

  let levelTitle, levelMsg;
  if (totalRepos === 0) {
    levelTitle = "Yolculuk henüz başlamadı";
    levelMsg =
      "Henüz hiç repo yok, ama bir yolculuk tek bir adımla başlar. İlk projeyi oluşturmak için bugün harika bir gün!";
  } else if (totalRepos <= 10) {
    levelTitle = "Yolculuk başladı";
    levelMsg = `${totalRepos} repoyla kod yazmaya adım atmışsın. Bu aşamada en önemli şey düzenli commit alışkanlığı kazanmak. Her yeni proje seni bir adım ileriye taşır — devam et!`;
  } else if (totalRepos <= 30) {
    levelTitle = "Yolun yarısındasın";
    levelMsg = `${totalRepos} repoyla ciddi bir portföy oluşturmaya başlamışsın. Şimdi yapabileceğin en iyi şey: birkaç projeyi derinlemesine geliştirmek ve README'lerini özenle yazmak. İşverenler tam bunu seviyor!`;
  } else if (totalRepos <= 60) {
    levelTitle = "Deneyimli geliştirici";
    levelMsg = `${totalRepos} repoyla ne istediğini bilen, üretken bir geliştiricisin. Açık kaynak projelere katkı vermek, kendi kütüphanelerini yayımlamak ve diğer geliştiricilerle iş birliği yapmak seni bir üst lige taşır.`;
  } else {
    levelTitle = "GitHub ustası";
    levelMsg = `${totalRepos} repoyla GitHub'a gerçek anlamda hakim birisin. Bu seviyede topluluk üzerinde büyük etki yaratabilirsin — mentorluk, teknik konuşmalar, blog yazıları veya viral bir açık kaynak proje ile izini bırak!`;
  }
  analysis.push({ title: levelTitle, content: levelMsg });

  if (languages.length > 0) {
    const topLang = languages[0];
    const pct = ((topLang.count / totalRepos) * 100).toFixed(1);
    const diversity =
      languages.length >= 5
        ? `${languages.length} farklı dil kullanarak gerçekten çok yönlü bir geliştirici olduğunu kanıtlıyorsun.`
        : languages.length >= 3
        ? `${languages.length} farklı teknolojiyle çalışıyorsun — çeşitliliğini artırmaya devam et.`
        : "Tek bir dile odaklanmışsın; bu derinlik için iyi, ama farklı teknolojileri de keşfetmeni öneririm.";
    analysis.push({
      title: "Teknoloji profili",
      content: `Projelerinin %${pct}'i ${topLang.name} ile yazılmış — bu senin ana silahın. ${diversity}`,
    });
  }

  let starMsg;
  if (totalStars === 0)
    starMsg =
      "Henüz yıldız almamışsın, ama bu tamamen normal. Projelerin dikkat çekmeye başladığında yıldızlar kendiliğinden gelecek.";
  else if (totalStars <= 10)
    starMsg = `${totalStars} yıldızla görünürlük kazanmaya başlamışsın. Projelerini sosyal medyada paylaş, README'lerini iyileştir — fark çok büyük olur.`;
  else if (totalStars <= 50)
    starMsg = `${totalStars} yıldız harika bir başlangıç! Topluluk seni fark etmeye başladı. En popüler projeye odaklanmaya devam et.`;
  else if (totalStars <= 200)
    starMsg = `${totalStars} yıldızla güçlü bir topluluk etkisi yaratıyorsun. Projelerinin gerçek değer ürettiği açıkça görülüyor!`;
  else
    starMsg = `${totalStars} yıldız — bu ciddi bir topluluk nüfuzu! Projelerini büyütmeye devam et, potansiyelin devasa.`;
  analysis.push({ title: "Topluluk etkisi", content: starMsg });

  let ageMsg;
  if (accountAge < 0.5)
    ageMsg =
      "GitHub'a yeni katılmışsın — her şey önünde. Düzenli commit atmayı alışkanlık haline getir.";
  else if (accountAge < 2)
    ageMsg = `${Math.floor(
      accountAge * 12
    )} aydır GitHub'dasın. Bu süreye göre ${totalRepos} repo iyi bir hız — tutarlılığı koru!`;
  else if (accountAge < 5)
    ageMsg = `${Math.floor(
      accountAge
    )} yıldır platformdasın ve ${totalRepos} repo biriktirmişsin. Artık uzun vadeli projelere yatırım yapmanın tam zamanı.`;
  else
    ageMsg = `${Math.floor(
      accountAge
    )} yıllık GitHub deneyimiyle toplulukta referans noktası olabilecek birisin. Bu birikimi paylaşmak büyük değer yaratır.`;
  analysis.push({ title: "Süre ve tutarlılık", content: ageMsg });

  if (streak.current > 0) {
    analysis.push({
      title: "Seri",
      content: `Şu anda ${streak.current} günlük aktif serin var! En uzun serin ${streak.longest} gün. Düzenli olmaya devam et — her gün biraz kod yazmak bile büyük fark yaratır.`,
    });
  } else if (streak.longest > 0) {
    analysis.push({
      title: "Seri",
      content: `En uzun aktif serin ${streak.longest} gün olmuş. Yeni bir seri başlatmak için bugün küçük bir commit at — her şey bir adımla başlar!`,
    });
  }

  if (totalRepos > 0) {
    const hasReadmes = repos.filter(
      (r) => r.description && r.description.length > 20
    ).length;
    const readmePct = ((hasReadmes / totalRepos) * 100).toFixed(0);

    const tips = [];
    if (readmePct < 50)
      tips.push("Proje açıklamalarını ve README dosyalarını güçlendir — bu görünürlüğünü artırır.");
    if (totalStars < totalRepos * 0.1)
      tips.push("Projelerini sosyal medyada ve topluluk forumlarında paylaş.");
    if (user.followers < 10)
      tips.push("Diğer geliştiricilerin projelerine yorum yap ve etkileşime geç.");
    if (repos.filter((r) => r.fork).length > totalRepos * 0.5)
      tips.push("Kendi orijinal projelerini oluştur — fork oranı yüksek profil zayıf görünebilir.");

    if (tips.length > 0) {
      analysis.push({ title: "Gelişim önerileri", content: tips.join(" ") });
    }
  }

  return analysis;
}

export function ProfileScore({ events, repos, totalStars, totalForks, user }) {
  const streak = calculateStreak(events);
  const score = calculateProfileScore(repos, totalStars, totalForks, user, events);
  const label = getScoreLabel(score);

  return (
    <section className="plate" aria-label="Profil skoru">
      <div className="plate__head">
        <h2 className="plate__title">Parlaklık</h2>
        <span className="plate__note">0–100 · son 100 olay</span>
      </div>
      <div className="plate__body">
        <div className="score">
          <div className="score__figure">
            <div className="score__value">
              {score}
              <span>/100</span>
            </div>
            <div className="score__label">{label}</div>
          </div>

          <div>
            <div className="scale" aria-hidden="true">
              <div className="scale__track">
                <div className="scale__fill" style={{ width: `${score}%` }} />
              </div>
              <div className="scale__ticks">
                {[0, 20, 40, 60, 80, 100].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>

            <dl className="figures">
              <div>
                <dt>Güncel seri</dt>
                <dd>
                  {streak.current}
                  <small>gün</small>
                </dd>
              </div>
              <div>
                <dt>En uzun seri</dt>
                <dd>
                  {streak.longest}
                  <small>gün</small>
                </dd>
              </div>
              <div>
                <dt>Aktif gün</dt>
                <dd>
                  {streak.totalActiveDays}
                  <small>gün</small>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export {
  calculateStreak,
  calculateProfileScore,
  getScoreLabel,
  getAdvancedAIAnalysis,
};

export function AIAnalysis({ user, repos, totalStars, languages, events }) {
  const streak = calculateStreak(events);
  const analysis = getAdvancedAIAnalysis(
    user,
    repos,
    totalStars,
    languages,
    repos.length,
    streak
  );

  return (
    <section className="plate" aria-label="Okuma notları">
      <div className="plate__head">
        <h2 className="plate__title">Okuma notları</h2>
        <span className="plate__note">veriden çıkarılmış yorum, model değil</span>
      </div>
      <div className="plate__body" style={{ paddingTop: 4 }}>
        {analysis.map((item, idx) => (
          <div className="passage" key={idx}>
            <h3 className="passage__title">{item.title}</h3>
            <p className="passage__body">{item.content}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
