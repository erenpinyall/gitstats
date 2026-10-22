import { COLORS } from "../constants";
import { ScrollReveal, TiltCard, AnimatedCounter } from "./InteractiveEffects";

const S = {
  card: {
    background: "rgba(13,17,23,0.85)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "28px",
    marginBottom: "24px",
    position: "relative",
    overflow: "hidden",
  },
  cardTitle: {
    fontSize: "17px",
    fontWeight: "600",
    marginBottom: "20px",
    color: COLORS.text,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  analysisItem: {
    marginBottom: "14px",
    padding: "16px 20px",
    background: "rgba(0,255,136,0.04)",
    borderRadius: "14px",
    border: "1px solid rgba(0,255,136,0.08)",
  },
};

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
    let checkDate = daySet.has(today) ? new Date() : new Date(Date.now() - 86400000);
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
  if (score >= 90) return { label: "Efsanevi", color: "#ffd700", emoji: "🏆" };
  if (score >= 75) return { label: "Mükemmel", color: COLORS.accent, emoji: "🔥" };
  if (score >= 60) return { label: "İyi", color: COLORS.accent4, emoji: "⚡" };
  if (score >= 40) return { label: "Gelişiyor", color: COLORS.accent3, emoji: "📈" };
  if (score >= 20) return { label: "Başlangıç", color: COLORS.muted, emoji: "🌱" };
  return { label: "Yeni Başlayan", color: COLORS.accent2, emoji: "🚀" };
}

function getAdvancedAIAnalysis(user, repos, totalStars, languages, totalRepos, streak, score) {
  const analysis = [];
  const accountAge =
    (new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24 * 365);

  let levelEmoji, levelTitle, levelMsg;
  if (totalRepos === 0) {
    levelEmoji = "🌱";
    levelTitle = "Yolculuk Henüz Başlamadı";
    levelMsg =
      "Henüz hiç repo yok, ama bir yolculuk tek bir adımla başlar. İlk projeyi oluşturmak için bugün harika bir gün!";
  } else if (totalRepos <= 10) {
    levelEmoji = "🚀";
    levelTitle = "Yolculuk Başladı!";
    levelMsg = `${totalRepos} repoyla kod yazmaya adım atmışsın. Bu aşamada en önemli şey düzenli commit alışkanlığı kazanmak. Her yeni proje seni bir adım ileriye taşır — devam et!`;
  } else if (totalRepos <= 30) {
    levelEmoji = "⚡";
    levelTitle = "Çoktan Yolun Yarısındasın";
    levelMsg = `${totalRepos} repoyla ciddi bir portföy oluşturmaya başlamışsın. Şimdi yapabileceğin en iyi şey: birkaç projeyi derinlemesine geliştirmek ve README'lerini özenle yazmak. İşverenler tam bunu seviyor!`;
  } else if (totalRepos <= 60) {
    levelEmoji = "🔥";
    levelTitle = "Deneyimli Geliştirici";
    levelMsg = `${totalRepos} repoyla ne istediğini bilen, üretken bir geliştiricisin. Açık kaynak projelere katkı vermek, kendi kütüphanelerini yayımlamak ve diğer geliştiricilerle iş birliği yapmak seni bir üst lige taşır.`;
  } else {
    levelEmoji = "🏆";
    levelTitle = "GitHub Ustası";
    levelMsg = `${totalRepos} repoyla GitHub'a gerçek anlamda hakim birisin. Bu seviyede topluluk üzerinde büyük etki yaratabilirsin — mentorluk, teknik konuşmalar, blog yazıları veya viral bir açık kaynak proje ile izini bırak!`;
  }
  analysis.push({ title: `${levelEmoji} ${levelTitle}`, content: levelMsg });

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
      title: "🛠️ Teknoloji Profili",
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
  analysis.push({ title: "⭐ Topluluk Etkisi", content: starMsg });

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
  analysis.push({ title: "📅 Süre & Tutarlılık", content: ageMsg });

  if (streak.current > 0) {
    analysis.push({
      title: "🔥 Seri",
      content: `Şu anda ${streak.current} günlük aktif serin var! En uzun serin ${streak.longest} gün. Düzenli olmaya devam et — her gün biraz kod yazmak bile büyük fark yaratır.`,
    });
  } else if (streak.longest > 0) {
    analysis.push({
      title: "🔥 Seri",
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
      analysis.push({
        title: "💡 Gelişim Önerileri",
        content: tips.join(" "),
      });
    }
  }

  return analysis;
}

export function ProfileScore({ events, repos, totalStars, totalForks, user }) {
  const streak = calculateStreak(events);
  const score = calculateProfileScore(repos, totalStars, totalForks, user, events);
  const { label, color, emoji } = getScoreLabel(score);

  return (
    <ScrollReveal>
      <TiltCard style={S.card} className="card-hover fade-up">
        <div className="glow-line" />
        <div style={S.cardTitle}>🏅 Profil Skoru</div>
        <div style={{ display: "flex", alignItems: "center", gap: "32px", flexWrap: "wrap" }}>
          <div style={{ textAlign: "center", minWidth: "140px" }}>
            <div style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto" }}>
              <svg viewBox="0 0 120 120" style={{ transform: "rotate(-90deg)" }}>
                <circle
                  cx="60" cy="60" r="52"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="8"
                />
                <circle
                  cx="60" cy="60" r="52"
                  fill="none"
                  stroke={color}
                  strokeWidth="8"
                  strokeDasharray={`${(score / 100) * 327} 327`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dasharray 1s ease" }}
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: "28px", fontWeight: "700", color }}><AnimatedCounter value={score} /></span>
                <span style={{ fontSize: "10px", color: COLORS.muted }}>/100</span>
              </div>
            </div>
            <div style={{ marginTop: "10px", fontSize: "14px", fontWeight: "600", color }}>
              {emoji} {label}
            </div>
          </div>

          <div style={{ flex: 1, minWidth: "200px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(0,255,136,0.04)", borderRadius: "10px" }}>
            <span style={{ fontSize: "13px", color: COLORS.muted }}>Güncel Seri</span>
            <span style={{ fontSize: "15px", fontWeight: "700", color: streak.current > 0 ? COLORS.accent : COLORS.muted }}>
              🔥 {streak.current} gün
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(0,255,136,0.04)", borderRadius: "10px" }}>
            <span style={{ fontSize: "13px", color: COLORS.muted }}>En Uzun Seri</span>
            <span style={{ fontSize: "15px", fontWeight: "700", color: COLORS.gold }}>
              🏆 {streak.longest} gün
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "rgba(0,255,136,0.04)", borderRadius: "10px" }}>
            <span style={{ fontSize: "13px", color: COLORS.muted }}>Toplam Aktif Gün</span>
            <span style={{ fontSize: "15px", fontWeight: "700", color: COLORS.accent4 }}>
              📊 {streak.totalActiveDays} gün
            </span>
          </div>
          </div>
        </div>
      </TiltCard>
    </ScrollReveal>
  );
}

export function AIAnalysis({ user, repos, totalStars, languages, events }) {
  const streak = calculateStreak(events);
  const score = calculateProfileScore(repos, totalStars, 0, user, events);
  const analysis = getAdvancedAIAnalysis(user, repos, totalStars, languages, repos.length, streak, score);

  return (
    <ScrollReveal>
      <TiltCard style={S.card} className="card-hover fade-up">
        <div className="glow-line" />
        <div style={S.cardTitle}>🤖 AI Destekli Profil Analizi</div>
        {analysis.map((item, idx) => (
          <ScrollReveal key={idx} delay={idx * 0.05}>
            <div style={S.analysisItem}>
              <div
                style={{
                  fontWeight: "600",
                  color: COLORS.accent,
                  marginBottom: "6px",
                  fontSize: "14px",
                }}
              >
                {item.title}
              </div>
          <div
            style={{
              lineHeight: "1.65",
              color: COLORS.text,
              fontSize: "14px",
            }}
          >
            {item.content}
          </div>
            </div>
          </ScrollReveal>
        ))}
      </TiltCard>
    </ScrollReveal>
  );
}
