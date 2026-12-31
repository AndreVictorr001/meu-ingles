/* Fases B2 e C1 e exercícios originais da 3.0.
   u(título, subtítulo, meta, gramática[tema,regra,exemplo], expressões "termo~tradução~cat~exemplo", roleplay, escrita, debate) */
(function(){
const u=(e,p,goal,g,x,rp,wr,op)=>({e,p,goal,g:{t:g[0],r:g[1],x:g[2]},x:x.trim().split("\n").map(l=>l.split("~")),rp,wr,op});
window.B2=[
u("Building an argument","Argumentação","Defender uma posição por 3 minutos com exemplos e contra-argumento.",["Linking contrast and result","whereas/while contrastam; so... that e such... that mostram consequência.","The task was so long that I split it in two."],`
make a case for~defender a ideia de~x~Let me make a case for remote work.
back up~sustentar, apoiar~p~Can you back up that claim?
take into account~levar em conta~x~We should take costs into account.
drawback~desvantagem~n~The main drawback is the price.
outweigh~superar em peso~v~The benefits outweigh the risks.
that's not necessarily true~isso não é necessariamente verdade~f~That's not necessarily true for small firms.
a valid point~um argumento válido~n~You raise a valid point.
rule out~descartar~p~We can't rule out another rate hike.
by and large~de modo geral~x~By and large, the plan worked.
stick to the point~manter-se no assunto~x~Let's stick to the point.`,"Debate with me about four-day work weeks. Push back on every argument.","Write 180-220 words arguing for or against online degrees, with one counter-argument.","Should companies require employees to return to the office?"),
u("Meetings that move","Reuniões","Conduzir e participar de uma reunião, interrompendo com educação.",["Indirect and polite questions","Depois de Could you tell me..., a ordem é de afirmação.","Could you tell me when the report is due?"],`
chair a meeting~conduzir uma reunião~x~She will chair the meeting today.
jump in~entrar na conversa~p~Sorry to jump in, but I have a question.
circle back~retomar depois~p~Let's circle back to this on Friday.
action item~tarefa definida~n~I have two action items from the call.
on the same page~alinhados~x~I want to make sure we're on the same page.
run through~repassar rapidamente~p~Let me run through the numbers.
bring up~levantar um assunto~p~He brought up the deadline issue.
take the lead~assumir a frente~x~I can take the lead on this.
wrap-up~encerramento~n~Let's do a quick wrap-up.
could you elaborate~poderia detalhar~f~Could you elaborate on that point?`,"You chair a project meeting. I report a delay and propose a fix. Interrupt me politely.","Write meeting minutes (150 words) with decisions and action items.","Are most meetings a waste of time?"),
u("Negotiating","Negociação","Negociar prazo, preço ou condição e chegar a um acordo.",["Conditionals for negotiation","If + past, would suaviza propostas; as long as impõe condição.","We would agree if you extended the deadline."],`
meet halfway~chegar a um meio-termo~x~Could we meet halfway on the price?
bargaining power~poder de barganha~n~Large clients have more bargaining power.
counteroffer~contraproposta~n~They sent a counteroffer this morning.
concede~ceder, admitir~v~We can concede on the timeline.
as long as~desde que~c~That works as long as the fee stays the same.
deal breaker~condição inaceitável~n~No remote days would be a deal breaker.
terms and conditions~termos e condições~n~Please review the terms and conditions.
settle for~contentar-se com~p~I won't settle for less.
win-win~bom para os dois lados~a~It's a win-win solution.
walk away~desistir do acordo~p~Be ready to walk away.`,"Negotiate my starting salary. You are the hiring manager with a limited budget.","Write an email with a counteroffer and one concession (150 words).","Is it better to negotiate hard or to protect the relationship?"),
u("Following the news","Notícias","Resumir uma notícia e dizer o que é fato e o que é opinião.",["Reporting verbs","claim, deny, suggest, warn mudam a força da informação.","The minister denied raising taxes."],`
allegedly~supostamente~d~The firm allegedly hid the losses.
break the news~dar a notícia~x~A local paper broke the news.
coverage~cobertura~n~The coverage was very one-sided.
biased~tendencioso~a~That headline sounds biased.
weigh in~opinar~p~Experts weighed in on the decision.
backlash~reação negativa~n~The policy caused a backlash.
unveil~revelar~v~The government will unveil the plan.
on the record~oficialmente~x~He refused to speak on the record.
downplay~minimizar~v~Officials downplayed the risk.
in the long run~no longo prazo~x~In the long run, prices should fall.`,"Discuss a current news story with me and ask what my sources are.","Summarize a news story in 150 words, separating facts from opinions.","Has social media made news better or worse?"),
u("Economics in plain English","Economia","Explicar juros, inflação e política fiscal para um leigo.",["Passive with reporting verbs","It is expected that... / X is expected to...","Inflation is expected to slow next year."],`
price in~precificar~p~Markets have already priced in the cut.
headwind~fator contrário~n~Higher costs are a headwind.
tailwind~fator favorável~n~A weak currency was a tailwind for exporters.
hawkish~duro contra a inflação~a~The bank's tone was hawkish.
dovish~favorável a juros baixos~a~Investors expected a dovish statement.
purchasing power~poder de compra~n~Inflation erodes purchasing power.
fiscal deficit~déficit fiscal~n~The fiscal deficit widened.
spillover~efeito de transbordamento~n~There may be spillover into other markets.
level off~estabilizar~p~Prices began to level off.
downturn~retração~n~The downturn lasted a year.`,"I explain this month's monetary policy; you ask naive questions.","Explain in 200 words why interest rates affect jobs.","Should fighting inflation matter more than growth?"),
u("Tough interviews","Entrevistas complexas","Responder perguntas comportamentais no formato STAR.",["Past perfect and narrative","had + particípio mostra o que veio antes.","By the time we noticed, the file had been sent."],`
walk me through~explique passo a passo~x~Walk me through your last project.
track record~histórico de resultados~n~She has a strong track record.
step up~assumir a responsabilidade~p~I had to step up when my colleague left.
setback~contratempo~n~We faced a setback in March.
turn around~reverter a situação~p~We turned the process around.
measurable~mensurável~a~Give a measurable result.
stakeholders~partes interessadas~n~I updated all stakeholders.
prioritize~priorizar~v~I had to prioritize urgent requests.
in hindsight~olhando para trás~x~In hindsight, I should have asked earlier.
a steep learning curve~curva de aprendizado íngreme~x~It was a steep learning curve.`,"Behavioral interview for an investment operations analyst. Ask follow-up questions.","Write two STAR stories from your work (200 words).","Do behavioral interviews really predict performance?"),
u("Professional discussions","Discussões profissionais","Explicar um processo do trabalho e propor melhoria.",["Causative have/get","have something done = alguém faz para você.","We had the records reviewed by another team."],`
bottleneck~gargalo~n~Manual checks are the bottleneck.
workflow~fluxo de trabalho~n~We redesigned the workflow.
phase out~desativar aos poucos~p~We will phase out the old form.
roll out~implementar~p~They rolled out a new system.
flag~sinalizar~v~Please flag any inconsistencies.
in line with~de acordo com~x~The process is in line with the rules.
loophole~brecha~n~The new rule closed a loophole.
hand off~repassar~p~I'll hand off the case on Monday.
scalable~escalável~a~Automation makes it scalable.
trade-off~perde e ganha~n~There's a trade-off between speed and control.`,"You are a foreign colleague. I explain how a registration process works and suggest a fix.","Write a one-page proposal (200 words) to remove a bottleneck.","Will automation improve compliance work?"),
u("Longer texts","Textos extensos","Ler um artigo longo e resumir a tese e as evidências.",["Participle clauses","-ing/-ed encurtam orações.","Having read the report, I disagree with its conclusion."],`
the gist~a ideia geral~n~I only got the gist of the article.
skim~ler por alto~v~Skim the text before reading closely.
scan for~procurar informação~p~Scan for dates and figures.
claim~afirmação~n~The author's claim is weak.
evidence~evidência~n~There's little evidence for that.
underlying~subjacente~a~The underlying problem is trust.
shed light on~esclarecer~x~The study sheds light on saving habits.
overlook~deixar passar~v~The report overlooks small investors.
draw a conclusion~tirar uma conclusão~x~It's too early to draw a conclusion.
thought-provoking~que faz refletir~a~It was a thought-provoking essay.`,"Discuss an article I read. Ask me for the thesis, evidence and my view.","Summarize a long article in 180 words and give your opinion.","Are people losing the ability to read long texts?"),
u("Authentic English","Inglês autêntico","Entender fala rápida: reduções, fillers e phrasal verbs.",["Spoken reductions","gonna, wanna, kinda: reconheça; escreva a forma completa em textos formais.","I'm gonna head out. (= going to)"],`
kind of~meio que~x~I'm kind of tired today.
you know what I mean~entende o que quero dizer~f~It was weird, you know what I mean?
no way~nem pensar; não acredito~x~No way! Are you serious?
I'm down~topo~f~Pizza tonight? I'm down.
hit up~procurar, chamar~p~Hit me up when you're in town.
figure out~descobrir~p~I can't figure out this accent.
catch~entender o que foi dito~v~Sorry, I didn't catch that.
fair enough~justo~x~Fair enough, you have a point.
my bad~foi mal~x~My bad, I sent the wrong file.
beats me~não faço ideia~x~Why is it closed? Beats me.`,"Chat casually with natural contractions and slang; explain any I miss.","Transcribe 1 minute of a video and mark every reduction.","Should learners imitate casual speech?")
];
window.C1=[
u("Sophisticated argumentation","Argumentação sofisticada","Sustentar uma tese com concessões e refutações.",["Inversion for emphasis","Not only / Rarely + auxiliar antes do sujeito.","Not only is it costly, but it is also unfair."],`
albeit~ainda que~c~The plan worked, albeit slowly.
notwithstanding~não obstante~c~Notwithstanding the risks, we proceeded.
a compelling case~argumento convincente~n~She made a compelling case.
concede the point~admitir o ponto~x~I'll concede the point on cost.
refute~refutar~v~The data refutes that theory.
premise~premissa~n~I question the premise.
follow that~seguir-se que~x~It doesn't follow that prices will fall.
on balance~pesando tudo~x~On balance, I support it.
play devil's advocate~fazer o advogado do diabo~x~Let me play devil's advocate.
caveat~ressalva~n~One caveat: the sample is small.`,"Challenge my premises relentlessly on a policy question.","Write a 250-word essay with a concession and a rebuttal.","Is economic growth compatible with sustainability?"),
u("Shades of meaning","Nuances","Escolher entre quase sinônimos e graduar certeza.",["Hedging","tend to, arguably, it would seem reduzem a força.","It would seem that demand is weakening."],`
arguably~pode-se dizer~d~It is arguably the best option.
reluctant~relutante~a~He was reluctant to commit.
reticent~reservado~a~She is reticent about her plans.
blatant~descarado~a~It was a blatant error.
subtle~sutil~a~There's a subtle difference.
downright~francamente, totalmente~d~That's downright wrong.
somewhat~um tanto~d~The results were somewhat disappointing.
tantamount to~equivalente a~x~Silence is tantamount to approval.
imply~sugerir nas entrelinhas~v~Are you implying I was late?
infer~deduzir~v~We can infer that costs rose.`,"Give me sentences and make me soften or strengthen them.","Rewrite a blunt email in three tones: direct, diplomatic, very formal.","Is political correctness a form of precision?"),
u("Idiomatic English","Expressões idiomáticas","Usar expressões com naturalidade, sem exagero.",["Fixed expressions","Idioms não mudam de ordem nem de preposição.","We're back to square one."],`
a blessing in disguise~um mal que vem para o bem~x~Losing that job was a blessing in disguise.
the ball is in your court~a decisão é sua~x~I sent the offer; the ball is in your court.
cut corners~fazer de qualquer jeito~x~Don't cut corners on checks.
back to square one~voltar à estaca zero~x~The deal failed, so we're back to square one.
hit the nail on the head~acertar em cheio~x~You hit the nail on the head.
read between the lines~ler nas entrelinhas~x~Read between the lines of the statement.
a long shot~tentativa difícil~x~It's a long shot, but let's try.
burn the midnight oil~estudar ou trabalhar até tarde~x~I burned the midnight oil before the exam.
on thin ice~em situação arriscada~x~He's on thin ice with his manager.
move the goalposts~mudar as regras no meio~x~The client keeps moving the goalposts.`,"Tell a work story together and use idioms; correct unnatural uses.","Write a 200-word story using four idioms naturally.","Do idioms make non-native speakers sound better or forced?"),
u("Academic English","Inglês acadêmico","Apresentar um estudo com registro formal.",["Nominalisation","Transformar verbos em substantivos torna o texto formal.","The rise in rates led to a reduction in lending."],`
hypothesis~hipótese~n~The data supports our hypothesis.
findings~resultados~n~The findings are preliminary.
methodology~metodologia~n~The methodology has limitations.
correlation~correlação~n~Correlation is not causation.
account for~explicar; representar~p~Exports account for 20% of output.
empirical~empírico~a~There is empirical support for this.
thereby~desse modo~d~Rates fell, thereby boosting credit.
posit~postular~v~The authors posit a link between them.
robust~robusto~a~The result is robust to changes.
outlier~ponto fora da curva~n~One outlier distorts the average.`,"You are a professor. I present an economics study and defend the method.","Write a 200-word abstract of a study.","Can economics ever be an exact science?"),
u("Corporate English","Inglês corporativo","Discutir estratégia, risco e governança.",["Subjunctive in recommendations","recommend/insist that + sujeito + verbo base.","We recommend that he review the policy."],`
leverage~aproveitar, alavancar~v~We can leverage existing data.
buy-in~apoio, adesão~n~We need buy-in from the board.
governance~governança~n~Good governance reduces risk.
due diligence~diligência prévia~n~Due diligence took two weeks.
risk appetite~apetite de risco~n~The firm has a low risk appetite.
accountability~responsabilização~n~Clear roles create accountability.
mitigate~mitigar~v~Controls mitigate operational risk.
bottom line~resultado final~n~It affects the bottom line.
escalate~levar a um nível superior~v~I had to escalate the issue.
going forward~daqui em diante~x~Going forward, we will check monthly.`,"Board meeting: I defend a risk recommendation before skeptical directors.","Write an executive summary (200 words) with a recommendation.","Should ESG criteria guide investment decisions?"),
u("Presentations","Apresentações","Apresentar 8 minutos e responder perguntas difíceis.",["Cleft sentences","What matters is... / It was X that...","What worries investors is uncertainty."],`
set the scene~contextualizar~x~Let me set the scene.
move on to~passar para~p~Let's move on to the results.
as you can see~como podem ver~f~As you can see, costs fell.
drive home~deixar bem claro~p~I want to drive home one message.
takeaway~conclusão principal~n~The key takeaway is simple.
touch on~mencionar brevemente~p~I'll touch on the risks later.
in a nutshell~em resumo~x~In a nutshell, we saved time.
field questions~responder perguntas~x~I'm happy to field questions.
off the top of my head~de cabeça~x~Off the top of my head, about ten.
follow up in writing~responder depois por escrito~x~I'll follow up in writing.`,"I present a fund to foreign investors; ask hard questions.","Script a 2-minute opening and closing.","What makes a presentation memorable?"),
u("Abstract discussions","Discussões abstratas","Falar de ética, sucesso e tecnologia com exemplos.",["Mixed conditionals","Passado hipotético com efeito no presente.","If I had studied abroad, I would speak differently now."],`
meritocracy~meritocracia~n~Is meritocracy a myth?
inherently~por natureza~d~Technology isn't inherently good.
ethical dilemma~dilema ético~n~It poses an ethical dilemma.
free will~livre-arbítrio~n~Do algorithms limit free will?
take for granted~dar como certo~x~We take stability for granted.
boil down to~resumir-se a~p~It boils down to trust.
double-edged sword~faca de dois gumes~n~Fame is a double-edged sword.
entail~implicar, acarretar~v~Freedom entails responsibility.
far-reaching~de longo alcance~a~The change had far-reaching effects.
the greater good~o bem maior~n~Is privacy worth sacrificing for the greater good?`,"Socratic dialogue: question my definitions of success.","Write 250 words on whether money can buy freedom.","Does technology make us more or less free?"),
u("Critical analysis","Análise crítica","Avaliar um texto: viés, lacunas e força dos argumentos.",["Stance adverbs","admittedly, ostensibly, conveniently revelam a posição.","The report conveniently ignores the costs."],`
ostensibly~aparentemente, em tese~d~The fee is ostensibly for security.
gloss over~passar por cima~p~The article glosses over the risks.
cherry-pick~escolher só o que convém~v~They cherry-picked the data.
flawed~falho~a~The reasoning is flawed.
hinge on~depender de~p~The argument hinges on one assumption.
unsubstantiated~sem comprovação~a~That claim is unsubstantiated.
nuanced~com nuances~a~We need a more nuanced view.
conflate~confundir duas coisas~v~Don't conflate price and value.
tacit~tácito~a~There was tacit approval.
stand up to scrutiny~resistir a um exame~x~The theory doesn't stand up to scrutiny.`,"Give me a short op-ed and make me attack its weak points.","Write a 250-word critique of an opinion article.","Is complete neutrality possible?"),
u("Spontaneous communication","Comunicação espontânea","Falar 3 minutos sem preparo sobre qualquer tema.",["Repair strategies","What I mean is... / Let me rephrase that.","What I'm getting at is that timing matters."],`
let me rephrase that~deixe-me reformular~f~Sorry, let me rephrase that.
what I'm getting at~aonde quero chegar~x~What I'm getting at is trust.
come to think of it~pensando bem~x~Come to think of it, you're right.
off the cuff~de improviso~x~She spoke off the cuff.
where was I~onde eu estava~f~Where was I? Oh yes, the budget.
for the sake of argument~só para argumentar~x~For the sake of argument, say rates double.
digress~divagar~v~But I digress.
wing it~improvisar~x~I didn't prepare, so I winged it.
hang on a second~só um segundo~f~Hang on a second, that's not right.
now that you mention it~agora que você falou~x~Now that you mention it, I saw that too.`,"Throw random topics at me; I speak 2 minutes on each.","Freewrite for 10 minutes without stopping, then edit.","Is improvisation a skill or a talent?")
];
})();
