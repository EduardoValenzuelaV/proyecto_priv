/* ============================================================
   CONFIGURACIÓN
   ============================================================ */
const FECHA_INICIO = '2026-10-17';
// Servidor del rincón en Cloudflare (ver rincon-servidor/GUIA.md). Vacío = funciona como antes, directo con ntfy.
// Con servidor: los temas de ntfy quedan ocultos, el buzón pide la clave de Dallana, las cartas no se pierden y su progreso se respalda.
const URL_RINCON = '';
// Aviso de visitas por ntfy.sh: suscríbete a este tema en la app ntfy. Vacío = sin aviso.
const NTFY_TEMA = 'dallana-aviso-0232a591a0';
// Respaldo diario del progreso de Dallana (Eduardo se suscribe a este tema en la app ntfy). Vacío = sin respaldo.
const NTFY_RESPALDO = 'dallana-respaldo-76a4c45d94';

const CARTA_LOCAL = `Para mi Dallana 💙

Nuestro primer mes juntos

Un mes. Dicho así parece poco, y sin embargo, cuando miro hacia atrás, siento que en estas semanas he vivido muchas cosas bonitas que quiero guardar para siempre. Quizás por eso quise escribirte esta carta: para dejar en palabras un poquito de todo lo que has significado para mí durante este tiempo y para que algún día puedas volver a leerla y recordar lo bonito que ha sido comenzar esta historia juntos.

No escribo esta carta para convencerte de lo maravillosa que eres. La escribo porque, desde que te conozco, he encontrado cada vez más razones para admirarte, y quería que pudieras ver, aunque fuera un poquito, lo que yo veo cuando te miro.

Hay muchas cosas de ti que me han ido enamorando, y aunque tu sonrisa tiene una manera especial de desarmarme, no es lo único que me hace mirarte con tanta admiración. Me enamora tu forma de ser, la manera en que te expresas, cómo defiendes lo que piensas y esa combinación tan bonita entre tu ternura, tu carácter y tu lado divertido. Me encanta escucharte hablar y sorprenderme con cada ocurrencia tuya. Contigo siempre hay algo nuevo que despierta mi curiosidad, y creo que eso es lo que más me gusta: que no me canso de conocerte. Cada conversación me deja con ganas de saber un poquito más de ti, de tus gustos, de tus historias y de todas esas pequeñas cosas que te hacen ser la persona de la que me estoy enamorando cada día más.

Y esa curiosidad también aparece en los detalles más pequeños. Me gusta descubrir más cosas hermosas que te hacen ser tú: como que te gusten las Nik de chirimoya alegre, que comas por colores y lo defiendas con tanta lógica que casi consigues convencerme, que cantes tan bonito (Soy tu Fan N°1) y que puedas pasar de hablarme con toda la pasión del mundo sobre algo que te gusta a decirme alguna tontería que termina sacándome una sonrisa. Quizás para ti sean detalles pequeños, pero para mí forman parte de todo aquello que hace que me encante estar contigo. Sé que todavía me queda muchísimo por conocer de ti, de tus historias, tus sueños, tus pensamientos y de todas esas partes de tu vida que poco a poco irás compartiendo conmigo. Y sinceramente, me hace muchísima ilusión descubrirlas.

Hay un recuerdo al que le tengo muchísimo cariño: el día 31 de octubre. Todavía me acuerdo de lo mucho que nos reímos, de las cosas ricas que compartimos, de cómo terminamos viendo aquellas películas de los Minions y esa parodia de terror jsjsj. No sé si tú la recuerdas con la misma emoción que yo, pero para mí fue una de esas noches que se quedan guardadas como un recuerdo muy especial que tengo contigo. No hubo necesidad de hacer nada extraordinario; simplemente disfruté de compartir ese tiempo contigo. Y creo que ahí entendí algo que cada vez tengo más claro: mi parte favorita de muchos planes no es lo que hacemos, sino que seas tú quien está a mi lado.

También hay una frase tuya que se quedó guardada en mi corazón: «Tú eres mi Talca y yo soy tu Arauco». No voy a intentar explicar lo que significa, porque siento que perdería un poquito de su magia. Es una de esas cosas que son nuestras, que quizás nadie más entendería de la misma manera. Solo quiero que sepas que la recuerdo con muchísimo cariño y que cada vez que pienso en ella me hace sonreír.

Quiero agradecerte también por todas esas pequeñas cosas que haces y que quizás no siempre notas. Por preocuparte de cómo amanecí, de si llegué bien; por interesarte en mis proyectos y alegrarte sinceramente cuando algo me sale bien. Recuerdo especialmente cuando me dijiste que estabas demasiado orgullosa de mí. Quizás no imaginas lo bonito que fue leer esas palabras y sentir que alguien a quien quiero tanto se alegra de verme avanzar. Son detalles que valoro muchísimo, porque me hacen sentir querido y acompañado. Y quiero que sepas que yo también estoy muy orgulloso de ti: de tus esfuerzos, de tus logros, de tus metas y de esa manera tan tuya de enfrentar las cosas y preocuparte por las personas que quieres.

Quiero que sepas que conmigo siempre tendrás a alguien dispuesto a escucharte, alguien con quien puedas compartir tus pensamientos, tus alegrías, tus preocupaciones y hasta esas cosas que a veces cuesta poner en palabras. Me gustaría conocerte también en esos momentos en los que no sabes muy bien qué sientes o simplemente necesitas un abrazo y un poquito de compañía. No espero que siempre tengas una sonrisa ni que todos tus días sean buenos; quiero compartir contigo los días bonitos, pero también acompañarte en los momentos difíciles. Y deseo que tú también encuentres en mí esa confianza, que nunca tengas miedo de decirme lo que piensas o sientes.

Ojalá algún día pudieras mirarte con un poquito de la ternura con la que yo te miro. Y no me refiero solamente a lo bonita que te ves en una foto, o tu hermosa sonrisa o a lo bien que te queda ese estilo de vestir que tienes y que tanto me gusta. Me refiero también a cuando te emocionas hablando de algo que te apasiona, cuando cantas, cuando defiendes tus ideas o cuando tienes alguno de esos gestos tan tuyos con las personas que quieres. Hay tantas cosas bonitas en ti que van mucho más allá de lo que se puede ver a simple vista. No tienes que ser perfecta ni demostrarme nada para merecer mi cariño. No quiero que cambies tu esencia para encajar en ninguna parte. Me gusta quién eres, con tu personalidad, tus ideas y esa forma tan bonita que tienes de ser.

No voy a prometerte que todos los días serán perfectos, porque sé que la vida no funciona así. Pero sí quiero prometerte algo que está en mis manos: siempre voy a escucharte, respetarte y, sobre todo, siempre estaré aquí para ti. Y por supuesto, voy a seguir intentando hacerte sonreír, porque verte feliz y escuchar esa risa tuya es una de mis cosas favoritas en este mundo.

Nos quedan tantas películas por ver, caminatas tranquilas, comidas por compartir, canciones por descubrir y momentos que todavía ni siquiera imaginamos. Quiero acompañarte en tus proyectos, celebrar tus logros, escuchar tus historias y seguir descubriendo todo aquello que te hace ilusión. Como me dijiste con tanta dulzura, tendremos un hermoso futuro juntos. No sé exactamente qué nos espera en cada capítulo, pero me encanta pensar que todavía tenemos tantas páginas por escribir y que puedo descubrirlas a tu lado, sin prisa y disfrutando de cada etapa.

Gracias por este primer mes, por tus risas, tus abrazos, tus conversaciones, tus ocurrencias y por dejarme conocer un poquito más de ti. Gracias por compartirme tus días, tus pensamientos y esos pequeños mundos que forman parte de quien eres. Me hace muy feliz saber que estamos construyendo algo bonito y que, entre tantas personas, tengo la suerte de poder llamarte mi amor.

Y si este primer mes me ha enseñado algo, es que todavía me queda muchísimo de ti por descubrir. Qué suerte la mía jsjsjs, porque tengo la ilusión de seguir conociéndote, de enamorarme de tus pequeñas particularidades y de encontrar nuevas razones para admirarte. No quiero dejar de sorprenderme contigo ni de conquistarte en los pequeños detalles de cada día.

Feliz primer mes, mi Dallana.

Estoy enamorado de ti, de tu forma de ser y de todo eso que te hace tan especial para mí. 
Te quiero muchísimo, mi niña hermosa. 💙

Con todo mi amor,

Tu Amorcito.`;

/* ============================================================
   CONTENIDO LOCAL
   ============================================================ */
const CONTENIDO_LOCAL = {
  cartas: [
    {titulo:"Ábreme cuando estés triste",mensaje:"Si estás leyendo esto es porque algo te duele, y me gustaría estar ahí ahora mismo para abrazarte fuerte y no soltarte. No voy a decirte que no estés triste, porque tienes derecho a sentirte así. Solo quiero que sepas que no estás sola, ni ahora ni nunca. No tienes que explicarme nada ni tener las palabras correctas. Llora si lo necesitas, y después escríbeme, aunque sea solo un “estoy mal”. Yo voy a entender. Y cuando esto pase, porque va a pasar, voy a seguir aquí, igual que hoy.",paginas:[{"tipo": "carta", "texto": "Mi amor, no sé exactamente qué habrá pasado para que hoy te sientas así, pero me gustaría saberlo, si quieres contármelo.\n\nNo voy a intentar convencerte de que no es para tanto ni a decirte que tienes que mirar el lado positivo. A veces las cosas simplemente duelen, cansan o nos dejan sin muchas ganas de nada.\n\nSi quieres hablar, quiero escucharte. Si no sabes cómo explicar lo que te pasa, podemos ir descubriéndolo de a poquito. Y si prefieres distraerte con una película, conversar de cualquier tontería o simplemente descansar, también está bien.\n\nOjalá pudiera darte un abrazo ahora mismo. De esos en los que no hace falta decir demasiado.\n\nNo tengo una solución para cada cosa que te pueda pasar, pero sí tengo ganas de conocerte también en esos días y aprender a acompañarte de la manera que te haga bien.", "firma": "Te quiero mucho"}, {"tipo": "frase", "texto": "No necesitas tener un buen día para merecer cariño."}, {"tipo": "frase", "texto": "Me importa cómo estás, no solamente cómo sonríes."}, {"tipo": "carta", "texto": "Quería dejarte algo escrito para esos días en los que parece que todo cuesta un poquito más.\n\nA veces pienso en lo mucho que disfruto nuestras conversaciones, nuestras risas y esos momentos en los que terminamos haciendo cualquier cosa y aun así lo pasamos increíble. Me gusta todo eso, pero también quiero que sepas que no espero que cada día sea así.\n\nNo quiero que sientas que tienes que mostrarme siempre tu versión más alegre. Me interesa saber cómo estás de verdad, incluso cuando la respuesta no sea «bien».\n\nOjalá hoy encuentres algo pequeño que te haga sentir un poquito mejor: una canción que te guste, un té calentito, una conversación agradable o un momento para ti.\n\nY cuando quieras compartirlo conmigo, me encantará escucharte."}, {"tipo": "vale", "texto": "Un abrazo largo y una tarde tranquila juntos."}]},
    {titulo:"Ábreme cuando no te sientas bonita",mensaje:"Sé que hay días en que te miras al espejo y no te gusta lo que ves. Me da pena, porque yo te miro todos los días y no me canso de ver lo hermosa que eres. Pero lo que más me gusta de ti no sale en ninguna foto: es cómo te brillan los ojos cuando hablas de algo que amas, cómo te ríes de tus propias tonteras, cómo cantas cuando crees que nadie te escucha. Hoy, si no puedes creerlo tú, créeme a mí: eres la mujer más hermosa de mi mundo.",paginas:[{"tipo": "carta", "texto": "A mí me encanta descubrir tus pequeñas particularidades: tus gustos, tus expresiones, tu forma de defender tus ideas y hasta esas cosas que haces de una manera que probablemente nadie más haría igual.\n\nNo eres una fotografía ni tienes que verte de una manera determinada para ser especial.\n\nMe gusta la persona con la que converso, la que se ríe conmigo, la que tiene sus propias opiniones y la que todavía me sorprende con cosas nuevas.\n\nY me hace ilusión seguir conociéndola."}, {"tipo": "frase", "texto": "Ojalá algún día te hables con la misma ternura con la que hablas de las personas que quieres."}, {"tipo": "frase", "texto": "Tu sonrisa me encanta, pero no es lo único que me enamora."}, {"tipo": "vale", "texto": "Una sesión de fotografías juntos, sin preocuparnos por salir perfectos."}]},
    {titulo:"Ábreme cuando dudes de ti misma",mensaje:"Ya sé, esa vocecita que te dice que no eres suficiente. Yo también la conozco. Pero déjame contarte lo que yo veo: una mujer que estudia algo difícil porque le apasiona, que defiende lo que piensa aunque cueste, que no se rinde fácil. Todo lo que has logrado hasta ahora lo hiciste tú, con tu esfuerzo y tu cabeza. Esa voz miente. Y si hoy no te crees capaz, no pasa nada: yo creo en ti por los dos hasta que vuelvas a verlo.",paginas:[{"tipo": "carta", "texto": "Mi geóloga favorita, sé que a veces puedes dudar de tus capacidades, pero me gustaría que no olvidaras todo lo que hay detrás de la persona que eres hoy.\n\nMe gusta tu curiosidad, escucharte hablar de geología y ver cómo te interesas por aprender cosas nuevas. Me gusta que tengas opiniones propias y que no tengas miedo de defender lo que piensas.\n\nNo quiero decirte que todo será fácil ni que nunca te vas a equivocar. Seguramente habrá momentos en los que las cosas no resulten como esperabas. Pero eso no significa que no seas capaz.\n\nMe gustaría que pudieras reconocer tus propios avances, incluso los que parecen pequeños. No tienes que compararte con nadie ni llevar el ritmo de otra persona.\n\nYo voy a seguir alegrándome de tus logros, pero espero que tú también puedas sentir orgullo por todo lo que estás construyendo."}, {"tipo": "carta", "texto": "Hay tantas cosas que todavía puedes aprender, tantos lugares que puedes conocer y tantas metas que puedes alcanzar.\n\nNo tienes que tener todas las respuestas ahora. Me gusta pensar que todavía estás descubriendo muchas partes de ti, y que eso no tiene nada de malo.\n\nSi alguna vez sientes que no avanzas, recuerda que no todo el esfuerzo se nota inmediatamente. A veces uno está aprendiendo, intentando y preparando el terreno para algo que todavía no llega.\n\nY cuando consigas algo que te costó, quiero que me lo cuentes. Me gusta escucharte hablar de tus proyectos y saber qué cosas te hacen ilusión.\n\nEstoy orgulloso de ti, mi amor."}, {"tipo": "frase", "texto": "Me gustaría que reconocieras cuánto has avanzado, no solamente cuánto te falta."}, {"tipo": "frase", "texto": "Tu camino no tiene que parecerse al de nadie."}, {"tipo": "frase", "texto": "No te apures: todavía tienes mucho por descubrir."}, {"tipo": "vale", "texto": "Una tarde de estudio juntos, con snacks y descansos."}]},
    {titulo:"Ábreme cuando tengas un mal día",mensaje:"No tienes que arreglarlo todo hoy. Date permiso de que sea un mal día y nada más. Come algo rico, ponte cómoda, y si quieres contarme todo con lujo de detalles, aquí estoy para escucharte y enojarme junto a ti por lo que sea que te haya pasado. Mañana vas a despertar y esto se va a ver más chiquito. Mientras tanto, te mando el abrazo más largo que puedas imaginar.",paginas:[{"tipo": "carta", "texto": "Hola, amor. ¿Qué pasó hoy?\n\nNo sé si fue un día agotador, si algo salió mal o si simplemente no fue uno de esos días que dan ganas de recordar. Pero me gustaría escucharte.\n\nPuedes contarme desde lo más importante hasta esa pequeña tontería que te molestó durante horas. A veces esos detalles también necesitan salir.\n\nY si no tienes ganas de hablar del día, podemos hacer otra cosa. Elegir una película, compartir canciones, comer algo rico o conversar de cualquier tema que se nos ocurra.\n\nNo quiero que sientas que tienes que convertir un mal día en uno bueno solamente porque estamos hablando.\n\nQuizás mañana se vea todo un poquito distinto. Por ahora, espero que puedas descansar."}, {"tipo": "carta", "texto": "Tengo una propuesta para hoy: dejar algunas cosas para después, ponerte cómoda y darte un ratito para ti.\n\nPuedes prepararte tu tecito, elegir algo rico y ver alguna película que te guste. No es necesario que aproveches cada minuto ni que termines todas tus tareas.\n\nY si quieres compañía, aquí tienes a alguien que estaría feliz de escucharte, aunque sea mientras me cuentas por quinta vez algo que ya me habías contado.\n\nA veces no necesitamos grandes planes. A mí me basta con compartir una conversación contigo y saber cómo estuvo tu día.\n\nCuídate un poquito, mi amor."}, {"tipo": "frase", "texto": "No todos los días tienen que salir bien."}, {"tipo": "frase", "texto": "Puedes descansar sin sentir que estás perdiendo el tiempo."}, {"tipo": "vale", "texto": "Una tarde en la que tú eliges qué hacemos y yo me encargo de organizarlo."}]},
    {titulo:"Ábreme cuando sientas que no puedes más",mensaje:"Para. Respira conmigo un segundo. No tienes que poder con todo, y no tienes que hacerlo sola. Sé que eres fuerte, pero ser fuerte no significa aguantarlo todo calladita. A veces ser fuerte es decir “necesito ayuda”. Así que hoy te pido algo: descansa, apóyate en mí, en tu familia, en la gente que te quiere. Llámame, a la hora que sea, de verdad. Nada de lo que tengas pendiente vale más que tú. Lo que importa ahora es que estés bien, y yo quiero ayudarte a llegar ahí.",paginas:[{"tipo": "carta", "texto": "Mi amor, si llegaste hasta aquí porque estás pasando por un momento que te supera, quiero que sepas que no tienes que encontrar todas las respuestas de inmediato.\n\nMe gustaría que pudieras darte un momento para respirar, descansar y pensar qué necesitas primero. No todo tiene que solucionarse hoy.\n\nSi quieres contarme qué está pasando, voy a escucharte. Quizás pueda ayudarte a ordenar algunas ideas, quizás solamente pueda acompañarte. Y si necesitas buscar apoyo en alguien más o pedir ayuda profesional, también está bien.\n\nNo quiero que sientas que tienes que poder con todo para demostrar algo.\n\nMe importa que estés bien, pero también me importa que puedas pedir lo que necesitas y cuidar de ti."}, {"tipo": "frase", "texto": "Pedir ayuda también puede ser parte de encontrar una salida."}, {"tipo": "carta", "texto": "Ojalá nunca sientas que tienes que aparentar fortaleza conmigo.\n\nNo me tienes que demostrar que eres capaz de soportarlo todo ni tienes que encontrar siempre una solución antes de contarme lo que pasa.\n\nYo también estoy aprendiendo a querer mejor, a escuchar con más atención y a reconocer cuándo puedo ayudar y cuándo simplemente debo respetar tu espacio.\n\nNo siempre voy a saber qué decir, y seguramente alguna vez me equivoque. Pero quiero que podamos hablarlo y aprender juntos.\n\nNo quiero ser alguien que te diga cómo tienes que sentirte. Quiero ser alguien con quien puedas hablar sin tener que fingir."}, {"tipo": "frase", "texto": "No tienes que resolverlo todo esta noche."}, {"tipo": "vale", "texto": "Un día tranquilo juntos, sin pendientes ni obligaciones."}]},
    {titulo:"Ábreme cuando estés orgullosa de ti",mensaje:"¡Mírate! Te lo dije, ¿o no? Sabía que ibas a poder. Quiero que te quedes un ratito con esta sensación y la disfrutes, porque te costó y te la ganaste. A veces pasas tan rápido a lo siguiente que no te das tiempo de celebrar, así que hoy celebra. Yo estoy feliz, orgulloso, emocionado, todo junto. Y una vez me dijiste que estabas demasiado orgullosa de mí; hoy me toca a mí decírtelo a ti: estoy demasiado orgulloso de ti, mi amor.",paginas:[{"tipo": "carta", "texto": "¡MI AMOR, CUÉNTAME!\n\n¿Qué pasó? ¿Cómo lo conseguiste? ¿Qué fue lo más difícil? ¿En qué momento te diste cuenta de que lo habías logrado?\n\nQuiero saber los detalles, incluso los que quizás pienses que no son importantes.\n\nMe gusta verte emocionada por algo que conseguiste y escuchar cuando me cuentas de tus avances. Sé que detrás de cada logro hay tiempo, esfuerzo y muchas cosas que no siempre se ven.\n\nPero hoy no quiero hablarte de lo que te falta ni de lo que viene después. Hoy quiero que disfrutes esto.\n\nOjalá puedas sentirte orgullosa de ti misma. Yo, por mi parte, estoy muy feliz de poder celebrar contigo."}, {"tipo": "frase", "texto": "Hoy quiero escucharte presumir de ti misma. ¡Con lujo de detalles!"}, {"tipo": "carta", "texto": "Quiero que guardes este momento.\n\nNo solamente por lo que conseguiste, sino por cómo llegaste hasta aquí. Por las veces que lo intentaste, por lo que aprendiste y por todo lo que pusiste de tu parte.\n\nMe gusta acompañarte en tus proyectos y saber que hay cosas que te ilusionan. Quiero seguir escuchando tus historias, conocer tus nuevos desafíos y celebrar esas pequeñas victorias que a veces uno pasa por alto.\n\nY si alguna vez vuelves a dudar de ti, quizás puedas recordar este día y todo lo que fuiste capaz de hacer.\n\nHoy toca celebrar, mi amor."}, {"tipo": "frase", "texto": "¡Siiiiiiiiiuuuuuuuuuuu!", "celebra": true, "stickers": ["assets/stickers/cr7-2.png", "assets/stickers/cr7-1.png", "assets/stickers/cr7-3.png"]}, {"tipo": "vale", "texto": "Una celebración elegida por ti, con comida rica incluida."}]},
    {titulo:"Ábreme cuando necesites recordar cuánto vales",mensaje:"Quiero que leas esto despacito. Vales muchísimo, y no lo digo por decir. No vales por tus notas, ni por lo que logras, ni por lo que piensen los demás. Vales porque eres tú: porque defiendes lo que crees aunque cueste, porque tienes un corazón enorme que a veces ni tú misma ves. Si alguien te hizo sentir menos, se equivocó. Si fuiste tú misma, te pido que te trates con la misma ternura con la que tratas a los demás. Tú mereces todo lo bonito que le das al mundo, y yo voy a estar aquí para recordártelo cada vez que se te olvide.",paginas:[{"tipo": "carta", "texto": "Dallana, hay algo que quisiera que nunca olvidaras: no tienes que estar consiguiendo cosas, haciendo todo bien o cumpliendo expectativas para tener valor.\n\nMe gusta tu forma de ser, tus ideas, tu curiosidad, tus gustos y esa combinación tan tuya entre ternura, carácter y humor.\n\nMe gusta que tengas un mundo propio, cosas que te apasionan y opiniones que a veces me hacen pensar de otra manera.\n\nNo quiero que te conviertas en alguien diferente para encajar en ningún lugar. Me gusta seguir descubriendo quién eres, incluso en esas partes que todavía estás conociendo tú misma.\n\nY espero que también puedas darte el tiempo de reconocer todo lo que hay en ti, sin exigirte ser perfecta."}, {"tipo": "frase", "texto": "No tienes que ser perfecta para que alguien disfrute de tu compañía."}, {"tipo": "carta", "texto": "Me encanta cuando hablas de algo que te interesa y se nota cuánto te gusta. Me encanta tu manera de cantar, tu estilo, tus ocurrencias y cómo puedes pasar de una conversación profunda a hacerme reír por cualquier tontería.\n\nMe gusta que seas tú, con tus gustos, tus ideas y tus particularidades.\n\nNo escribo esto para que tengas que verme como alguien que siempre tiene razón sobre ti. Es simplemente mi manera de contarte algunas de las cosas que he ido descubriendo y que me hacen admirarte.\n\nTodavía me queda muchísimo por conocer, y eso me hace ilusión."}, {"tipo": "frase", "texto": "Hay muchas razones para admirarte, incluso en lo cotidiano."}]},
    {titulo:"Ábreme cuando simplemente quieras sonreír",mensaje:"Ok, cierra los ojos un segundo y acuérdate de nosotros la noche del 31, muertos de la risa con esa parodia de terror. ¿Ya sonreíste? Si no, aquí va otra: en este mismo momento, en algún lugar, hay un tonto enamorado de ti pensando en lo afortunado que es. Ese soy yo. Tú eres mi Arauco y yo soy tu Talca, para siempre. Te amo, mi amor. 💙",paginas:[{"tipo": "carta", "texto": "Se informa a la señorita que:\n\n• La chirimoya alegre sigue teniendo una importancia que merece ser estudiada.\n• Hay una persona que recuerda con mucho cariño nuestras noches de películas.\n• Esa misma persona sigue pensando que tu risa es demasiado bonita.\n• Y, por último, se confirma que está bastante enamorada.\n\nNo hay más novedades por ahora.\n\nAtentamente,\nEl departamento de investigaciones."}]},
    {"titulo": "Ábreme cuando me extrañes", "mensaje": "Mi amor, si hoy me extrañas, quería dejarte unas palabras para que sepas que también pienso en ti.\n\nA veces echo de menos cosas muy sencillas: tenerte cerca, caminar contigo, escuchar tu voz sin depender de una pantalla o simplemente compartir un rato sin tener que planear nada especial.\n\nMe hace ilusión pensar en la próxima vez que nos veamos y en todas esas cosas que todavía tenemos pendientes.\n\nMientras tanto, me gusta saber cómo estuvo tu día.", "portada": "luna", "paginas": [{"tipo": "carta", "texto": "Me gusta que tengas tu mundo, tus actividades, tus personas y tus cosas. Quiero seguir conociendo todo eso y que podamos compartirlo sin dejar de ser nosotros mismos.\n\nCuando nos extrañemos, podemos buscar una forma de sentirnos cerca: una llamada, una canción, una conversación o simplemente contarnos cómo va el día.\n\nY cuando volvamos a encontrarnos, tendremos nuevas historias que contarnos y seguramente algún plan pendiente.", "firma": "Con amor, Eduardo"}, {"tipo": "frase", "texto": "Tengo un abrazo pendiente contigo."}, {"tipo": "vale", "texto": "Una cita planeada para nuestro próximo encuentro."}]}
  ],
  museo: [
    {titulo:'Tu vocación',descripcion:'Tu curiosidad por la geología y la dedicación que pones en tu carrera me inspiran.',mensaje:'Mi geóloga favorita.',icono:'geologa',tecnica:'Rocas, fósiles y mucha curiosidad',foto:''},
    {titulo:'Tu sonrisa',descripcion:'Tu sonrisa tiene el poder de arreglarme el día, aunque venga malo.',mensaje:'Mi lugar favorito del mundo.',icono:'sonrisa',tecnica:'Luz natural sobre un día cualquiera',foto:''},
    {titulo:'Tus gustos',descripcion:'Sushi, pizza, turrones y esos momentos simples que disfrutamos juntos.',mensaje:'Me gusta aprender qué cosas te hacen feliz.',icono:'gustos',tecnica:'Sushi, pizza y turrones sobre mesa compartida',foto:''},
    {titulo:'Nuestros paseos',descripcion:'Caminar contigo por Conce siempre es un buen plan.',mensaje:'A tu lado, cualquier camino se vuelve mi favorito.',icono:'paseos',tecnica:'Caminata larga por Conce',foto:''},
    {titulo:"Tu voz",descripcion:"Me encanta escucharte cantar; podría quedarme horas así.",mensaje:"Mi cantante favorita.",icono:'voz',tecnica:'Canto a capela',foto:''},
    {titulo:"Tu manera de cuidar",descripcion:"Siempre te preocupas de si llegué bien, de si comí, de cómo amanecí.",mensaje:"Me haces sentir muy querido.",icono:'cuidar',tecnica:'Mensajes de «¿llegaste bien?»',foto:''},
    {titulo:"Tu carácter",descripcion:"Defiendes lo que piensas con seguridad, y eso me encanta de ti.",mensaje:"Nunca dejes de hacerlo.",icono:'caracter',tecnica:'Convicción al óleo',foto:''},
    {titulo:"Tu lado divertido",descripcion:"Pasas de hablar súper en serio a decir una tontera en segundos.",mensaje:"Contigo me río de verdad.",icono:'divertida',tecnica:'Tonteras en tiempo récord',foto:''},
    {titulo:"Tu estilo",descripcion:"Me encanta tu forma de vestir; tiene algo muy tuyo.",mensaje:"Siempre te ves muy pero muy linda.",icono:'estilo',tecnica:'Moda propia, sin copiar a nadie',foto:''},
    {titulo:"Tus ojitos hermosos",descripcion:"Podría quedarme mirándolos por horas; dicen todo lo que sientes sin que hables.",mensaje:"Me pierdo en ellos cada vez.",icono:'ojitos',tecnica:'Mirada en técnica mixta',foto:''},
    {titulo:"La mejor cocinera del mundo",descripcion:"Todo lo que cocinas sabe a cariño, y eso no se aprende en ninguna receta.",mensaje:"Mi chef favorita, sin discusión.",icono:'cocinera',tecnica:'Receta secreta con cariño',foto:''}
  ],
  autoestima: [
    {texto:'Eres valiente, incluso en los días difíciles.'},
    {texto:'Tu bondad marca la diferencia en quienes te rodean.'},
    {texto:'Mereces todo el cariño del mundo.'}
  ],
  frasco: [
    'Un abrazo cuando lo necesites.',
    'Una sonrisa para alegrar tu día.',
    'Recuerda que eres importante.'
  ],
  suenos: [
    {id:'sueno-1',titulo:'Conocer un lugar nuevo',descripcion:'',hecho:false},
    {id:'sueno-2',titulo:'Ver una película juntos',descripcion:'',hecho:false},
    {id:'sueno-3',titulo:'Salir a caminar sin apuro',descripcion:'',hecho:false}
  ]
};

/* ============================================================
   TEMPORADAS: la página y Alejandro se visten solos según la fecha (js/temporadas.js y, la Navidad, js/navidad.js).
   desde / hasta: 'MM-DD' (si hasta es antes que desde, la temporada cruza el Año Nuevo). Si dos se juntan
   (Año Nuevo cae dentro de la Navidad), manda la que va más arriba en la lista y la otra sigue decorando debajo.
   desdeAno (opcional): no se activa antes de ese año (el primer aniversario es en 2027).
   saludo: lo que dice la portada («…, mi Dallana ♥») · disfraces: los únicos que Alejandro usa en esos días
   (fuera de su temporada no salen) · frases: lo que le dice a mamá el primer rato de cada día de la temporada.
   Para ver cualquier día: Dallana.html?de=prueba&fecha=2027-02-14
   ============================================================ */
const TEMPORADAS = [
  { id: 'cumple', nombre: 'Cumpleaños de Dallana', desde: '08-12', hasta: '08-12', saludo: 'Feliz cumpleaños', disfraces: ['cumpleanos'],
    frases: ['¡¡Feliz cumpleaños, mamá!! 🎂 Papá y yo te preparamos tu torta: pide un deseo y sopla las velitas.',
      '¡Hoy es tu día, mamá! 🎉 Estoy tan feliz que no paro de bailar. ¿Viste tu torta?'] },
  { id: 'aniversario', nombre: 'Aniversario', desde: '10-17', hasta: '10-17', desdeAno: 2027, saludo: 'Feliz aniversario',
    disfraces: ['ramo-de-tulipanes', 'lentes-de-corazon', 'san-valentin'],
    frases: ['¡Feliz aniversario, mamá! 💞 Hoy hace un año papá y tú empezaron esta historia… y yo estoy orgullosísimo.',
      'Mamá, hoy es el aniversario: te preparé un resumen de todo lo que han vivido juntos. ¡Míralo arriba! 💗'] },
  { id: 'anonuevo', nombre: 'Año Nuevo', desde: '12-31', hasta: '01-02', saludo: 'Feliz Año Nuevo', disfraces: ['ano-nuevo', 'fiesta-de-ano-nuevo', 'brindis'],
    frases: ['¡Mamá, brindemos! 🥂 Que este año venga con muchos abrazos, risas y paseos de la mano con papá.',
      '¡Feliz año nuevo, mamá! 🎆 Mi propósito es quererte todavía más (y comerme las 12 uvas sin atorarme).'] },
  { id: 'sanvalentin', nombre: 'San Valentín', desde: '02-08', hasta: '02-15', saludo: 'Feliz San Valentín', disfraces: ['san-valentin', 'ramo-de-tulipanes', 'lentes-de-corazon'],
    frases: ['Mamá, ¿quieres ser mi San Valentín? 💘 Papá dice que él te lo pidió primero… pero yo te traje corazones.',
      'Hoy el cartero soy yo: te traigo una carta llena de besitos de parte de papá 💌',
      '¿Sabías que papá sonríe más cuando piensa en ti? Yo lo vi, mamá 🥰'] },
  { id: 'halloween', nombre: 'Halloween', desde: '10-25', hasta: '11-01', saludo: 'Feliz Halloween', disfraces: ['murcielago', 'fantasmita', 'brujita-de-pociones', 'calabaza', 'vampirito'],
    frases: ['¡Dulce o truco, mamá! 🎃 Yo elijo… ¡abrazo!', '¡Buuu! ¿Te asusté? 👻 Tranquila, soy el fantasmita más tierno del mundo.',
      'Hice una poción mágica: tres gotitas de amor de papá y una calabaza. ¡Pruébala! 🧪'] },
  { id: 'navidad', nombre: 'Navidad', desde: '12-01', hasta: '01-14', saludo: null,
    disfraces: ['navidad', 'reno', 'viejito-pascuero', 'duende-ayudante', 'grunon-verde', 'mi-pobre-angelito', 'sueter-navideno'], frases: [] },
];

/* Carta del cumpleaños (12 de agosto) y del aniversario (17 de octubre): aparecen en la sección especial de ese día.
   Cámbialas por tus palabras, mi amor: son las que ella va a leer ese día. vale: lo que se canjea contigo. */
const CARTA_CUMPLE = { titulo: 'Feliz cumpleaños, mi amor',
  texto: 'Hoy celebramos el día en que llegaste al mundo… y yo celebro que llegaste a mi vida. Te deseo un año lleno de risas, de sueños cumplidos y de muchos abrazos (los míos, sobre todo). Te amo, Dallana.',
  vale: 'un día entero de consentirte: tú mandas 👑' };
const CARTA_ANIVERSARIO = { titulo: 'Un año de nosotros',
  texto: 'Hace un año empezamos esta historia en Conce, y desde entonces todo es más bonito. Gracias por cada día, por tu risa, tu paciencia y tu cariño. Por muchos años más juntos, mi amor. Te amo.' };

/* ============================================================
   LA CAJITA DEL CUMPLEMES (js/cajita.js): pasado diciembre, cada 17 se abre una cajita nueva con una sorpresa.
   Va una por mes, en orden desde los 3 meses (17 de enero de 2027). Cámbialas o agrega más cuando quieras;
   si se acaban, vuelven a salir los vales con un mensaje de «otro mes juntos».
   ============================================================ */
const CAJITAS_CUMPLEMES = [
  { titulo: 'Tres meses de nosotros', texto: 'Mi amor: tres meses y todavía me pongo nervioso cuando me escribes. Gracias por elegirme cada día.', vale: 'una tarde de helados, con todos los toppings 🍦' },
  { titulo: 'Cuatro meses', texto: 'Cuatro meses aprendiendo de ti: lo que te hace reír, lo que te da miedo, lo que te gusta. Quiero seguir aprendiendo toda la vida.', vale: 'una noche de películas con cabritas y tapadita 🍿' },
  { titulo: 'Cinco meses', texto: 'Contigo hasta los días normales se sienten especiales. Gracias por hacer bonita mi rutina.', vale: 'un picnic con tus cosas favoritas 🧺' },
  { titulo: 'Medio año juntos', texto: '¡Medio año, mi amor! Seis meses de mensajes, de risas y de extrañarnos. Lo mejor de este año fuiste tú.', vale: 'una cita sorpresa planeada entera por mí ✨' },
  { titulo: 'Siete meses', texto: 'Siete meses y sigo sonriendo como tonto cuando veo tu nombre en el teléfono.', vale: 'un desayuno rico donde tú quieras 🥐' },
  { titulo: 'Ocho meses', texto: 'Gracias por tu paciencia, por tus consejos y por estar incluso de lejos. Eres mi lugar favorito.', vale: 'un paseo de la mano por donde tú elijas 🌷' },
  { titulo: 'Nueve meses', texto: 'Nueve meses de nosotros. Me encanta la persona que soy cuando estoy contigo.', vale: 'una carta escrita a mano, solo para ti ✉️' },
  { titulo: 'Diez meses', texto: 'Diez meses y cada vez te admiro más. Estoy orgulloso de ti, de todo lo que eres y de todo lo que logras.', vale: 'un día sin celulares, solo nosotros 📵' },
  { titulo: 'Once meses', texto: 'Ya casi un año… y siento que recién estamos empezando. Me haces muy feliz.', vale: 'cocinar juntos tu comida favorita 🍝' },
  { titulo: '¡Un año juntos!', texto: 'Un año, mi amor. Gracias por cada momento. Por muchos años más, de la mano.', vale: 'una escapada juntos: tú eliges el destino 🧳' },
  { titulo: 'Trece meses', texto: 'Empezamos el segundo año y te quiero todavía más que el primero.', vale: 'una sesión de fotos de nosotros 📷' },
  { titulo: 'Catorce meses', texto: 'Contigo todo es más fácil y más bonito. Gracias por ser mi compañera.', vale: 'tu antojo favorito, a domicilio 🍰' }
];

/* ============================================================
   07 · NUESTROS MOMENTOS: el álbum de fotos (js/album.js)
   Cada elemento es una hoja:
     {foto, palabra}                      → una foto grande con esquineros dorados
     {collage: [foto, foto, foto], palabra} → dos polaroids en un cordel y una foto con borde de estampilla
   palabra: lo único escrito a mano en la hoja (corto). La tapa usa TAPA_ALBUM.
   desde: 'AAAA-MM-DD' (opcional) → la hoja aparece recién ese día (para no adelantar sorpresas del taller).
   Para sumar una foto: súbela a assets/fotos/ y agrega una línea aquí.
   ============================================================ */
const TAPA_ALBUM = 'assets/fotos/Dallana2.jpg';
const ALBUM = [
  {foto:'assets/fotos/Dallana2.jpg', palabra:'nosotros ♡'},
  {collage:['assets/fotos/Dallana1.jpg', 'assets/fotos/migeo.jpg', 'assets/fotos/Dallana3.jpg'], palabra:'tú ♡'},
  {foto:'assets/fotos/Dallana4.jpg', palabra:'inolvidable ♡'},
  {foto:'assets/fotos/abrazados.jpg', palabra:'mi lugar favorito ♡'},
  {collage:['assets/fotos/besitos.jpg', 'assets/fotos/sonrisas.jpg', 'assets/fotos/beso.jpg'], palabra:'besitos ♡'},
  {foto:'assets/fotos/pesebre.jpg', palabra:'nuestra Navidad ♡', desde:'2026-12-16'}
];

/* ============================================================
   EL TALLER DE ALEJANDRO (calendario de adviento: se muestra todo diciembre)
   Cada puertita tiene 3 pasos: 1) Alejandro en su taller con una frase, 2) el regalo del día
   y 3) un adorno para el árbol de Dallana (el 24 es la estrella y el árbol se enciende).
   Del 1 al 12 se abren todas; desde el 13, cada una desde su día.
   - actividad: lo que hace Alejandro en el taller: 'pinta' | 'envuelve' | 'hornea' | 'duerme' | 'estrella'
   - tipo:
       'sticker' → sticker: número en STICKERS_TALLER
       'juego'   → juego: 'cerezas' (atrapa los turrones) | 'regalos' | 'trineo' | 'memorice' | 'arbol' (todos con 3 fases); al ganarlo se lleva el sticker
       'postal'  → postal: assets/pixel/taller/postal-<postal>.png; lugar: el pie; sello: el matasellos
       'escena'  → escena: ruta del GIF (texto y firma son opcionales)
       'vale'    → cupón para canjear con Eduardo; vale: lo que dice después de «Cupón para…»; texto: la letra chica
       'foto'    → foto: ruta de la foto, o fotos: [varias rutas] (se cambian al tocarla); pie: lo que va escrito abajo (estilo polaroid);
                   ancha: true si la foto es horizontal (4:3)
       'carta'   → texto largo (párrafos separados por una línea en blanco), y puede traer sticker
   - frase: lo que dice Alejandro · titulo y texto: el regalo · firma · adornoFrase: al recibir el adorno
   Los dibujos salen de propuesta/taller.py, propuesta/recuerdo_patitos.py y propuesta/escena_udec.py.
   ============================================================ */
/* Calendario en pausa: mientras sea true, ninguna puertita se abre y al tocarla sale este mensaje. */
const ADVIENTO_EN_PAUSA = false;
const ADVIENTO_MENSAJE_PAUSA = 'Eduardo está trabajando en estos minutos. Gracias por su comprensión y cariño 💛';

// mismo orden que assets/pixel/taller/stickers.png; dia = puertita que lo regala
const STICKERS_TALLER = [
  {nombre:'Alejandro duende', dia:1}, {nombre:'Dragoncito bebé azul', dia:2}, {nombre:'Dragón cereza', dia:5},
  {nombre:'Dragón gordito mantequilla', dia:6}, {nombre:'Alejandro reno', dia:9}, {nombre:'Dragón lila dormilón', dia:10},
  {nombre:'Alejandro gruñón verde', dia:13}, {nombre:'Dragoncito menta', dia:14}, {nombre:'Alejandro mi pobre angelito', dia:17},
  {nombre:'Dragón estrellado', dia:18}, {nombre:'Dragón arcoíris', dia:22}, {nombre:'Alejandro viejito pascuero', dia:24}
];
// premio al completar el álbum (los 12 stickers): cámbialo por lo que quieras regalarle
const VALE_ALBUM = {titulo:'Vale por una cita sorpresa', texto:'Una salida planeada entera por papá, con todo lo que te gusta. Canjeable con Eduardo cuando tú quieras 💛'};
// mismo orden que assets/pixel/taller/adornos.png (el adorno N es el de la puertita N)
const ADORNOS_TALLER = ['Esfera con corazón', 'Galleta de jengibre', 'Cangrejito Alejandro', 'Bastón de caramelo', 'Geoda brillante',
  'Gorrito navideño', 'Campana dorada', 'Dragoncito azul', 'Cerezas', 'Nota musical', 'Calcetín', 'Esfera azul', 'Luna dormilona',
  'Pan de pascua', 'Turrón', 'Esfera verde', 'Corazón de cumplemes', 'Mango de cristal', 'Dragoncito rosa', 'Regalito', 'Velita',
  'Piña del bosque', 'Esfera dorada', 'Estrella de la punta'];

const TALLER = [
  {actividad:'pinta', tipo:'sticker', sticker:0,
    frase:'¡Mamá! Abrí mi taller de Navidad. Hoy pinté tu primer regalo… y quedé manchado entero 🎨',
    titulo:'¡Tu primer sticker!', texto:'Soy yo, versión duende. Pégame en tu álbum: este mes lo vamos a llenar juntos.',
    adornoFrase:'El primer adorno para tu árbol: un corazón, para que se sepa de quién es.'},
  {actividad:'envuelve', tipo:'juego', juego:'cerezas', sticker:1,
    frase:'¡Está lloviendo turrones en el taller! Papá dice que son de los que más le gustan a mamá… ¿me ayudas a juntarlos? 🍬',
    titulo:'Atrapa los turrones', texto:'Mueve a Alejandro con el dedo y junta turrones en 3 fases. ¡Ojo con el carbón, con el ají que da vuelta todo y atenta a los helados y regalos dorados!',
    adornoFrase:'La horneé yo… bueno, papá me ayudó a no quemarla 🍪'},
  {actividad:'hornea', tipo:'postal', postal:'conce', lugar:'Conce en Nochebuena 🎆', sello:'CONCE',
    frase:'Estaba horneando galletas y llegó el cartero… ¡te mandaron una postal! 💌',
    titulo:'Saludos desde Conce', texto:'Mi amor: Conce es donde empezó lo nuestro. Imagínatelo en Nochebuena: noche tibia, lucecitas en la costanera, fuegos artificiales y nosotros de la mano. Así quiero todas mis Navidades: contigo.',
    firma:'Con amor, Eduardo', adornoFrase:'Para que yo también esté colgadito en tu árbol 🦀'},
  {actividad:'duerme', tipo:'escena', escena:'assets/pixel/udec.gif',
    frase:'Me quedé dormidito… pero antes terminé un dibujo de ustedes dos caminando por la U 😴',
    titulo:'De la mano por la UdeC', texto:'Caminar contigo por la U, con el Campanil mirándonos, los árboles y el pasto. De esas cosas simples que contigo se vuelven mis favoritas. Te amo.',
    firma:'Eduardo', adornoFrase:'Dulce como tú 🍬'},
  {actividad:'pinta', tipo:'sticker', sticker:2,
    frase:'¡Mira, mamá! Pinté un dragón… creo que me quedó un poquito color cereza 🐉',
    titulo:'¡Sticker nuevo!', texto:'Un dragoncito cereza para tu colección. Dice que te cuida mientras duermes.',
    adornoFrase:'Para mi geóloga favorita: brilla por dentro, igual que tú 💎'},
  {actividad:'envuelve', tipo:'juego', juego:'regalos', sticker:3,
    frase:'Tengo un montón de regalos que envolver y me enredo con la cinta… ¿me echas una mano? 🎀',
    titulo:'Envuelve los regalos', texto:'Toca el regalo envuelto igualito al pedido de Alejandro: mismo papel, mismo diseño y misma cinta. Son 3 fases… ¡y en la última los regalos pasan por la cinta del taller!',
    adornoFrase:'Para que tu árbol también ande con gorrito 🎅'},
  {actividad:'hornea', tipo:'vale', vale:'ir por un helado 🍦',
    frase:'¡Papá me dejó imprimir cupones en el taller! Te hice el primero… ¡no lo pierdas! 🎟️',
    titulo:'¡Tu primer cupón!', texto:'Una tarde de verano, dos helados (el tuyo con todos los toppings que quieras) y nosotros de la mano. Invita papá.',
    adornoFrase:'Para que suene cada vez que te extraño 🔔'},
  {actividad:'pinta', tipo:'escena', escena:'assets/pixel/taller/recuerdo-patitos.gif',
    frase:'Hoy pinté un recuerdo muy bonito de ustedes dos… ¡mira! 🎨',
    titulo:'Recuerdo de cuando fuimos a ver los patitos', texto:'',
    adornoFrase:'Un dragoncito azul que voló hasta tu árbol 🐉'},
  {actividad:'envuelve', tipo:'sticker', sticker:4,
    frase:'Me disfracé de reno para tirar el trineo de papá… ¡mira mi nariz! 🔴',
    titulo:'¡Sticker de reno!', texto:'Alejandro reno, listo para llevarle regalos a mamá.',
    adornoFrase:'Unas cerecitas de diciembre, rojitas como tus mejillas 🍒'},
  {actividad:'hornea', tipo:'juego', juego:'trineo', sticker:5,
    frase:'Papá me prestó su trineo volador para repartir regalos por el cielo de verano… ¡ayúdame a no chocar con las gaviotas! 🛷',
    titulo:'Alejandro en trineo volador', texto:'Toca a la izquierda o a la derecha para cambiar de carril. Junta regalos y vuela del cielo de verano al atardecer y hasta la Nochebuena: 3 fases, con gorritos que te protegen y estrellas turbo.',
    adornoFrase:'Para que tu árbol tenga música 🎵'},
  {actividad:'hornea', tipo:'postal', postal:'udec', lugar:'La UdeC, en verano ☀️', sello:'UDEC',
    frase:'Llegó otra postal… ¡es la U en pleno verano, con arbolito y todo! ☀️',
    titulo:'Saludos desde la U', texto:'Mi amor: la U en diciembre, con sol, pasto verde, lucecitas y el Campanil mirándonos. Una Navidad de manga corta, caminando contigo de la mano, es mi panorama favorito.',
    firma:'Con amor, Eduardo', adornoFrase:'Para que te dejen dulces en Navidad 🧦'},
  {actividad:'hornea', tipo:'vale', vale:'que Eduardo te cocine algo rico 🍝',
    frase:'De tanto hornear me dio hambre… ¡y se me ocurrió este cupón para ti! Papá se pone el delantal 🎟️',
    titulo:'¡Otro cupón!', texto:'Tú eliges el menú: tu comida favorita, algo dulce o una once rica. Papá cocina con todo su amor (y después lava la loza).',
    adornoFrase:'Azul como el cielo de verano 💙'},
  {actividad:'pinta', tipo:'sticker', sticker:6,
    frase:'¡Hoy me disfracé de gruñón verde! Pero tranquila, mamá: no vengo a robarme la Navidad… solo tus abrazos 💚',
    titulo:'¡Sticker gruñón!', texto:'Un Alejandro gruñón y verde para tu álbum: por fuera enojón, por dentro te ama. ¡Ya vas por más de la mitad!',
    adornoFrase:'Para que tu árbol tenga lucecita hasta de noche 🌙'},
  {actividad:'envuelve', tipo:'juego', juego:'memorice', sticker:7,
    frase:'Desordené todos los adornos del taller… ¿me ayudas a encontrar los pares? 🧩',
    titulo:'Memorice navideño', texto:'Da vuelta las cartas de a dos y encuentra los pares de adornos. Son 3 fases (4, 6 y 8 pares) y al empezar cada una las vas a ver un ratito: ¡mira bien!',
    adornoFrase:'Un pan de pascua chiquito, como el de la once de Navidad 🍞'},
  {actividad:'hornea', tipo:'postal', postal:'talca', lugar:'Talca, en verano ☀️', sello:'TALCA',
    frase:'¡Llegó una postal de Talca! Papá sonrió cuando la vio… dice que él es tu Talca 💛',
    titulo:'Saludos desde Talca', texto:'Mi Arauco: solo te digo que siempre estoy pensando en ti, mi vida. Te extraño mucho 💛',
    firma:'Tu Talca', adornoFrase:'Un turrón, como los que nos gusta comer juntos 🍬'},
  {actividad:'envuelve', tipo:'foto', foto:'assets/fotos/pesebre.jpg', ancha:true, pie:'Amo que me acompañes en mis locuras',
    frase:'¡Encontré esta foto en el taller! Salen con una ovejita del pesebre… ¡qué risa! 🐑',
    titulo:'Mis locuras contigo', texto:'', firma:'Eduardo', adornoFrase:'Verde como los pinos de Navidad 🌲'},
  {actividad:'pinta', tipo:'carta', sticker:8,
    frase:'¡Hoy es su cumplemes! Pinté un corazón gigante y papá te escribió una carta 💌',
    titulo:'Feliz cumplemes, mi amor',
    texto:`Mi Dallana:

Hoy cumplimos dos meses juntos, y esta vez nos toca en pleno diciembre, con arbolito y todo. Gracias por cada día, por tu paciencia, por tus risas y por elegirme.

Alejandro y yo te armamos este taller para que diciembre se sienta como un abrazo largo. Y hoy, además de la carta, te ganaste un sticker especial.

Te amo mucho.`,
    firma:'Feliz cumplemes, Eduardo', adornoFrase:'El corazón de nuestro cumplemes ❤️'},
  {actividad:'envuelve', tipo:'juego', juego:'cerezas', dificil:true, sticker:9,
    frase:'¡Volvió la lluvia de turrones! Ahora caen más rápido… ¿te atreves? 🍬',
    titulo:'Atrapa los turrones (nivel 2)', texto:'Las mismas 3 fases, pero con más turrones que juntar, más rápido y con más carbón. ¡Tú puedes, mamá!',
    adornoFrase:'Un mango de cristal, dulce y brillante 🥭'},
  {actividad:'hornea', tipo:'postal', postal:'arauco', lugar:'Arauco, en verano ☀️', sello:'ARAUCO',
    frase:'Llegó una postal de Arauco… ¡huele a mar! Papá dice que tú eres su Arauco 💙',
    titulo:'Saludos desde Arauco', texto:'Mi amor: una postal de tu mar, con un montón de ganas de verte. Este Talca siempre está extrañando a su Arauco.',
    firma:'Tu Talca', adornoFrase:'Un dragoncito rosa, para que haga pareja con el azul 🐉'},
  {actividad:'envuelve', tipo:'vale', vale:'una cita navideña 🎄',
    frase:'¡Ya casi es Navidad! Envolví el último cupón con mi mejor cinta… ábrelo 🎟️',
    titulo:'¡Un cupón navideño!', texto:'Una cita con espíritu navideño: lucecitas, algo rico para comer, quizás un regalito… y nosotros de la mano. Tú eliges el día.', adornoFrase:'Un regalito chiquito, de los muchos que te mereces 🎁'},
  {actividad:'hornea', tipo:'postal', postal:'mapa', lugar:'De Talca a Arauco 🗺️', sello:'CON AMOR',
    frase:'Hoy hice un mapa… ¡es el camino de Talca a Arauco! Papá dice que se lo sabe de memoria 🗺️',
    titulo:'Tú eres mi Arauco y yo soy tu Talca', texto:'No importa cuántos kilómetros haya en el mapa: el camino de Talca a Arauco siempre termina en ti.',
    firma:'Tu Talca', adornoFrase:'Una velita para que siempre encuentres el camino a casa 🕯️'},
  {actividad:'envuelve', tipo:'juego', juego:'arbol', sticker:10,
    frase:'¡Se me desarmó el arbolito del taller! ¿Me ayudas a armarlo de nuevo? 🎄',
    titulo:'Arma el árbol', texto:'Toca dos piezas para cambiarlas de lugar. Primero 4 piezas, después 9… y al final, ¡una sorpresa!',
    adornoFrase:'Una piña del bosque, de los pinos de la U 🌲'},
  {actividad:'envuelve', tipo:'foto', fotos:['assets/fotos/Dallana1.jpg', 'assets/fotos/migeo.jpg'], pie:'Esta es la chica más hermosa de este mundo',
    frase:'Papá me pidió que envolviera sus fotos favoritas de todo el mundo… ¿adivinas quién sale? 📷',
    titulo:'Mi regalo del cielo', texto:'¡Tremendo regalo del cielo! 💛', firma:'Eduardo',
    adornoFrase:'La última esfera, dorada como esta Navidad ✨'},
  {actividad:'estrella', tipo:'carta', sticker:11,
    frase:'¡Es Nochebuena, mamá! Traje la estrella para la punta de tu árbol ⭐',
    titulo:'Feliz Navidad, mi amor',
    texto:`Mi Dallana:

Estos 24 adornos son 24 días pensando en ti. Alejandro y yo armamos este arbolito, adorno por adorno, solo para ti.

Gracias por ser mi persona favorita, por cuidarme, por reírte conmigo y por hacer que todo sea más bonito.

Esta es nuestra primera Navidad juntos, y quiero que sea la primera de muchas.`,
    firma:'Feliz Navidad. Te amo, Eduardo 💛', adornoFrase:'¡La estrella! Ahora tu árbol está completo… y se enciende ✨'}
];

const RESPALDO = [
 // Para reírse
  'Alerta: hay alguien sonriendo como tonto mientras piensa en ti. (Soy yo.)',
  'Contigo hasta esperar la micro se vuelve una aventura.',
  'Ranking oficial de mis cosas favoritas: 1. Tú. 2. Tú cantando. 3. Tú comiendo. 4. Lo demás.',
  'Estado actual: pensando en ti. Estado anterior: pensando en ti. Próximo estado: adivina.',
  'Tus ojitos deberían venir con advertencia: puede causar enamoramiento severo.',
  'Tengo una teoría: tu sonrisa debería estar prohibida. Es un peligro para mi concentración.',
  'Tú estudias rocas, yo estudio tus sonrisas. Los dos somos muy dedicados.',
  'Me encanta cuando defiendes tus ideas. Aunque a veces pierda yo. Bueno, casi siempre.',
  'Cuando cocinas no sé si me enamoro de la comida o de la cocinera. Bueno, sí sé.',
  'Mapa actualizado: Talca sigue extrañando a Arauco.',
  'Nivel de enamoramiento hoy: más que ayer, menos que mañana.',
  'Desde que te conozco sonrío mirando el celular. La gente ya me mira raro, y es tu culpa.',
  'Te prohíbo dudar de ti hoy. Firmado: tu amorcito, con toda la autoridad del mundo.',
  'Gracias por existir. En serio. Dale las gracias a tu mamá de mi parte.',
  'Si sonreíste, misión cumplida. Si no, aprieta otra vez, que tengo más.',
  // Tiernitos
  'Hoy no tengo nada profundo que decirte. Solo que eres linda. Muy linda. Demasiado.',
  'Cierra los ojos e imagina un abrazo gigante. Listo, ese era mío.',
  'Eres mi notificación favorita.',
  'Me sé de memoria cómo te ríes, y es de las cosas que más me gusta saber.',
  'Me gusta tu estilo. Y no hablo solo de cómo te vistes.',
  'Te debo tantos abrazos que perdí la cuenta. Te los voy a pagar todos, con intereses.',
  'Cuando sale una foto tuya sonriendo, yo la miro unas mil veces. Mínimo.',
  'Hoy te quiero así, tal cual: con tus ocurrencias, tus tonteras y esa sonrisa.',
  null, // quitado por Eduardo (22-nov); el hueco mantiene los ids de los demás
  'Mensaje del futuro: seguimos juntos y te sigues riendo igual de bonito.',
  'De todas mis notificaciones, las tuyas son las únicas que abro corriendo.',
  'Si alguna vez te sientes poca cosa, acuérdate de que hay alguien que se emociona porque le respondiste un mensaje.',
  'Te quiero linda, eso era todo. 💙',
  'Noticia de último minuto: Dallana sigue siendo la más linda. Seguiremos informando.',
  'Si me preguntan qué hago en mi tiempo libre, la respuesta honesta es: pensar en ti.',
  'Estoy haciendo una lista de tus defectos. Por ahora va en blanco. Seguiré buscando.',
  'Querida Dallana: este mensaje no tiene ningún propósito más que interrumpir tu día para decirte que te quiero.',
  'Dicen que no se puede tener todo en la vida. Claramente no te conocían.',
  'Mi celular ya sabe escribir tu nombre solo. Hasta él se dio cuenta de lo que me pasa.',
  'Si fueras una tarea, serías la única que haría con gusto y antes de tiempo.',
  'Te quiero más que tú a las Nik. Sí, sé que es mucho decir.',
  'Encuesta rápida: ¿quién es la más bonita? a) Dallana b) Dallana c) Todas las anteriores.',
  'Advertencia: este botón puede causar sonrisas incontrolables. Úsalo con responsabilidad.',
  'Tengo un problema: cada vez que me dices "amor", se me olvida lo que iba a decir.',
 
  'Si alguien te hace enojar hoy, avísame. No voy a hacer nada, pero te voy a dar la razón.',
  'Opinión científica de un no-geólogo: tú eres la roca más bonita de toda la corteza terrestre.',
  'Me robaste el corazón y no pienso poner denuncia.',
  'Si tuviera que describirte en una palabra, no podría. Me faltan palabras y me sobran sonrisas.',
  'Dato: la probabilidad de que esté pensando en ti ahora mismo es de un 99%. El 1% es cuando duermo. Y ahí sueño contigo.',
  'Tu risa debería venderse en farmacias. Cura cualquier cosa.',
  'Ya revisé y sí: sigues siendo mi persona favorita. Revisión diaria, resultado siempre igual.',
  'Hoy te mereces un premio. ¿Por qué? Por ser tú. Premio: este mensaje. Y un beso cuando nos veamos.',
  'Si te sientes cansada, imagina que te estoy haciendo cariño en el pelo.',
  'Mi superpoder secreto: reconocer tu risa en cualquier parte.',
  'Te aviso que hoy estás especialmente linda. No sé cómo lo sé, pero lo sé.',

 // Nuevos (22-nov): primero salen los que no ha visto
  'Dato geológico: las rocas tardan millones de años en formarse. Yo me demoré un segundo en enamorarme de ti.',
  'Pronóstico del tiempo en Talca: nublado, con 100% de probabilidad de extrañarte.',
  'Tu voz cantando debería tener derechos de autor. Yo pago la suscripción premium.',
  'Hoy pensé en ti 47 veces. Bueno, perdí la cuenta en la 12, pero fueron muchísimas.',
  null, // quitado por Eduardo (22-nov)
  'Esta página tiene dragones, perritos, un cangrejo y un juego… y aun así lo más bonito que hay eres tú.',
  'Si fueras un mineral, no aparecerías en los libros: serías demasiado brillante para clasificarte.',
  'Pásame tu horario de hoy. Es para saber a qué hora extrañarte más fuerte.',
  'Descubrimiento del día: tus abrazos cargan la batería más rápido que cualquier cargador. Necesito más pruebas.',
  'Error 404: no se encontró a nadie más linda que tú.',
  'Le pregunté a Google qué hacer cuando extrañas a alguien. Me dijo «mándale un mensaje». Aquí estoy.',
  'Tu risa es tan contagiosa que deberían ponerte en cuarentena. Conmigo, obvio.',
  'Si un día estás aburrida, acuérdate de que hay un cangrejo pixel esperándote. Y un novio también.',
  'Busqué «la persona más linda del mundo» y no salió tu foto. Ya mandé el reclamo.',
  'Si te portas bien hoy, te doy un premio. Si te portas mal, también. Contigo no sé ser estricto.',
  'Ya sé por qué estudias geología: te gusta lo que tiene historia. Y nosotros vamos a tener mucha.',
  'Notificación pendiente: tienes 1 beso sin reclamar. Vence nunca.',
 // Sus gustos (turrón, mango, chirimoya, michelada, vino)
  'Propuesta formal: una michelada, tú y yo, una tarde sin apuro. Acepto la respuesta en forma de beso.',
  'Brindo por ti con vino, con michelada o con jugo de mango. Lo importante no es el vaso, es por quién brindo.',
 // De sus gustos y de ustedes (elegidos por Eduardo)
  'Si tuviera el portal de Doctor Strange, ya estaría tocando tu puerta. Mientras tanto, te mando esto.',
  'Si esto fuera MasterChef, tú nunca saldrías eliminada. No porque cocines perfecto, sino porque el jurado (yo) está totalmente comprado.',
  'Me contaste que las rocas guardan la historia de la Tierra en capas. Yo estoy guardando la nuestra igual: un recuerdo encima del otro.',
  'Concepción tiene muchas cosas lindas, pero la mejor que me dio fuiste tú.',
].map((mensaje,i)=>({id:`offline-${i+1}`,mensaje,foto:''})).filter(m => m.mensaje);

const PLAYLIST = [
  {nombre:'Taylor Swift - Love Story', archivo:'Taylor Swift - Love Story.mp3'},
  {nombre:'The Weeknd, Ariana Grande - Die For You (Remix Lyric Video)', archivo:'The Weeknd, Ariana Grande - Die For You (Remix Lyric Video).mp3'},
  {nombre:'The Weeknd & Ariana Grande - Save Your Tears (Remix) (Official Video)', archivo:'The Weeknd & Ariana Grande - Save Your Tears (Remix) (Official Video).mp3'},
  {nombre:'Swedish House Mafia and The Weeknd - Moth To A Flame (Official Video)', archivo:'Swedish House Mafia and The Weeknd - Moth To A Flame (Official Video).mp3'},
  {nombre:'Billie Eilish - CHIHIRO (Official Music Video)', archivo:'Billie Eilish - CHIHIRO (Official Music Video).mp3'},
  {nombre:'Nessa Barrett - die first (official music video)', archivo:'Nessa Barrett - die first (official music video).mp3'},
  {nombre:'Billie Eilish - BIRDS OF A FEATHER (Official Music Video)', archivo:'Billie Eilish - BIRDS OF A FEATHER (Official Music Video).mp3'},
  {nombre:'The Verve - Bitter Sweet Symphony', archivo:'The Verve - Bitter Sweet Symphony.mp3'},
  {nombre:'New West - Those Eyes (Chapter 1)', archivo:'New West - Those Eyes (Chapter 1).mp3'}
];

/* Categorías de uso (las cuenta js/uso.js y las muestra estadisticas.html): [id, nombre, texto del aviso que la reconoce] */
const USO_CATEGORIAS = [
  ['sala', 'Sala de juegos', /sala de juegos|juegos de Alejandro/],
  ['album', 'Álbum de fotos', /álbum/],
  ['travesuras', 'Travesuras del taller', /travesura/],
  ['sobre', 'Abrir el sobre', /sobre de la portada/],
  ['dile', 'Dile algo a papá', /Dile algo a papá|te escribió|mensaje para papá/i],
  ['secretos', 'Secretos escondidos', /secreto|escondido/],
  ['libritos', 'Libritos «Ábreme cuando»', /librito|leyó la página/],
  ['carta', 'Carta principal', /carta principal/],
  ['buzon', 'Buzón de Alejandro', /buzón|abrió tu carta 💌|recibió/],
  ['juego', 'Juego Atrapa corazones', /juego|Atrapa corazones|récord/],
  ['musica', 'Música', /^puso «|pausó la música/],
  ['recuerdos', 'Cine Alejandro', /recuerdo pixel|Cine Alejandro/],
  ['sonrisas', 'Pedir sonrisas', /pidió una sonrisa|corazones de hoy/],
  ['mensajeDia', 'Mensaje del día', /mensaje del día/],
  ['adviento', 'Calendario de adviento', /puertita/],
  ['favoritos', 'Favoritos', /favorito/],
  ['museo', 'Museo', /museo/],
  ['stickers', 'Stickers', /sticker/],
  ['suenos', 'Sueños', /sueño/],
  ['portada', 'Cositas de la portada', /cositas de la portada/],
  ['menu', 'Menú de accesos', /usó el menú/],
  ['alejandro', 'Alejandro', /Alejandro|novedades/]
];
