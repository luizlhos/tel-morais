/* ===== Banco de exercícios =====  Nome|categoria|grupo|equipamento|tipo
   categoria: M=Musculação C=Cardio K=Core X=Crossfit · tipo: L=carga×reps B=peso corporal T=tempo A=cardio W=WOD */
const CATALOG_RAW=`Supino Reto com Barra|M|Peito|Barra|L
Supino Reto com Halteres|M|Peito|Halteres|L
Supino Inclinado com Barra|M|Peito|Barra|L
Supino Inclinado com Halteres|M|Peito|Halteres|L
Supino Declinado com Barra|M|Peito|Barra|L
Supino Declinado com Halteres|M|Peito|Halteres|L
Supino Reto no Smith|M|Peito|Smith|L
Supino Inclinado no Smith|M|Peito|Smith|L
Chest Press (máquina)|M|Peito|Máquina|L
Chest Press Inclinado (máquina)|M|Peito|Máquina|L
Crucifixo Reto com Halteres|M|Peito|Halteres|L
Crucifixo Inclinado com Halteres|M|Peito|Halteres|L
Crucifixo na Máquina (Peck Deck)|M|Peito|Máquina|L
Crossover Polia Alta|M|Peito|Polia|L
Crossover Polia Média|M|Peito|Polia|L
Crossover Polia Baixa|M|Peito|Polia|L
Flexão de Braço|M|Peito|Peso corporal|B
Flexão Inclinada|M|Peito|Peso corporal|B
Flexão Declinada|M|Peito|Peso corporal|B
Flexão Diamante|M|Tríceps|Peso corporal|B
Paralelas (Mergulho) para Peito|M|Peito|Peso corporal|B
Pullover com Halter|M|Peito|Halteres|L
Supino Pegada Fechada|M|Tríceps|Barra|L
Barra Fixa Pronada|M|Costas|Peso corporal|B
Barra Fixa Supinada (Chin-up)|M|Costas|Peso corporal|B
Barra Fixa Pegada Neutra|M|Costas|Peso corporal|B
Barra Fixa com Carga|M|Costas|Peso corporal|L
Barra Fixa Assistida (máquina)|M|Costas|Máquina|L
Puxada Frontal Pronada|M|Costas|Polia|L
Puxada Frontal Supinada|M|Costas|Polia|L
Puxada Pegada Neutra (triângulo)|M|Costas|Polia|L
Puxada Unilateral na Polia|M|Costas|Polia|L
Pulldown com Corda (braços estendidos)|M|Costas|Polia|L
Remada Curvada com Barra Pronada|M|Costas|Barra|L
Remada Curvada com Barra Supinada|M|Costas|Barra|L
Remada Pendlay|M|Costas|Barra|L
Remada Unilateral com Halter (serrote)|M|Costas|Halteres|L
Remada Curvada com Halteres|M|Costas|Halteres|L
Remada Cavalinho (T-bar)|M|Costas|Barra|L
Remada Cavalinho na Máquina|M|Costas|Máquina|L
Remada Sentada na Polia (triângulo)|M|Costas|Polia|L
Remada Sentada Pegada Aberta|M|Costas|Polia|L
Remada na Máquina Articulada|M|Costas|Máquina|L
Remada Baixa Unilateral na Polia|M|Costas|Polia|L
Remada Invertida (australiana)|M|Costas|Peso corporal|B
Remada Seal com Halteres|M|Costas|Halteres|L
Levantamento Terra Convencional|M|Posterior|Barra|L
Levantamento Terra Sumô|M|Glúteos|Barra|L
Levantamento Terra Romeno (Stiff)|M|Posterior|Barra|L
Stiff com Halteres|M|Posterior|Halteres|L
Rack Pull|M|Costas|Barra|L
Good Morning|M|Posterior|Barra|L
Hiperextensão Lombar (banco romano)|M|Costas|Peso corporal|B
Encolhimento com Barra|M|Trapézio|Barra|L
Encolhimento com Halteres|M|Trapézio|Halteres|L
Encolhimento no Smith|M|Trapézio|Smith|L
Desenvolvimento com Barra (militar)|M|Ombros|Barra|L
Desenvolvimento com Halteres|M|Ombros|Halteres|L
Desenvolvimento na Máquina|M|Ombros|Máquina|L
Desenvolvimento no Smith|M|Ombros|Smith|L
Arnold Press|M|Ombros|Halteres|L
Push Press|M|Ombros|Barra|L
Elevação Lateral com Halteres|M|Ombros|Halteres|L
Elevação Lateral na Polia|M|Ombros|Polia|L
Elevação Lateral na Máquina|M|Ombros|Máquina|L
Elevação Lateral Inclinada (deitado de lado)|M|Ombros|Halteres|L
Elevação Frontal com Halteres|M|Ombros|Halteres|L
Elevação Frontal com Anilha|M|Ombros|Anilha|L
Elevação Frontal na Polia|M|Ombros|Polia|L
Crucifixo Inverso com Halteres|M|Ombros|Halteres|L
Crucifixo Inverso na Máquina|M|Ombros|Máquina|L
Crucifixo Inverso na Polia|M|Ombros|Polia|L
Face Pull na Polia|M|Ombros|Polia|L
Remada Alta com Barra|M|Ombros|Barra|L
Rotação Externa na Polia|M|Ombros|Polia|L
Rotação Externa com Halter|M|Ombros|Halteres|L
Y-Raise no Banco Inclinado|M|Ombros|Halteres|L
Rosca Direta com Barra|M|Bíceps|Barra|L
Rosca Direta com Barra EZ|M|Bíceps|Barra EZ|L
Rosca Alternada com Halteres|M|Bíceps|Halteres|L
Rosca Simultânea com Halteres|M|Bíceps|Halteres|L
Rosca Martelo|M|Bíceps|Halteres|L
Rosca Martelo na Polia (corda)|M|Bíceps|Polia|L
Rosca Inclinada com Halteres|M|Bíceps|Halteres|L
Rosca Scott com Barra EZ|M|Bíceps|Barra EZ|L
Rosca Scott na Máquina|M|Bíceps|Máquina|L
Rosca Scott Unilateral com Halter|M|Bíceps|Halteres|L
Rosca Concentrada|M|Bíceps|Halteres|L
Rosca na Polia Baixa|M|Bíceps|Polia|L
Rosca Bayesian (polia por trás)|M|Bíceps|Polia|L
Rosca Spider|M|Bíceps|Barra EZ|L
Rosca 21|M|Bíceps|Barra|L
Rosca Inversa|M|Antebraço|Barra|L
Rosca de Punho|M|Antebraço|Barra|L
Rosca de Punho Inversa|M|Antebraço|Barra|L
Farmer's Walk (caminhada do fazendeiro)|M|Antebraço|Halteres|T
Suspensão na Barra (dead hang)|M|Antebraço|Peso corporal|T
Tríceps Testa com Barra EZ|M|Tríceps|Barra EZ|L
Tríceps Testa com Halteres|M|Tríceps|Halteres|L
Tríceps Pulley (barra)|M|Tríceps|Polia|L
Tríceps Pulley (corda)|M|Tríceps|Polia|L
Tríceps Pulley Inverso|M|Tríceps|Polia|L
Tríceps Francês com Halter|M|Tríceps|Halteres|L
Tríceps Francês Unilateral|M|Tríceps|Halteres|L
Tríceps Francês na Polia (overhead)|M|Tríceps|Polia|L
Tríceps Coice (kickback)|M|Tríceps|Halteres|L
Tríceps Coice na Polia|M|Tríceps|Polia|L
Mergulho no Banco|M|Tríceps|Peso corporal|B
Paralelas para Tríceps|M|Tríceps|Peso corporal|B
Tríceps na Máquina|M|Tríceps|Máquina|L
JM Press|M|Tríceps|Barra|L
Agachamento Livre com Barra|M|Quadríceps|Barra|L
Agachamento Frontal|M|Quadríceps|Barra|L
Agachamento no Smith|M|Quadríceps|Smith|L
Agachamento Goblet|M|Quadríceps|Halteres|L
Agachamento Hack (máquina)|M|Quadríceps|Máquina|L
Agachamento Pêndulo|M|Quadríceps|Máquina|L
Agachamento Búlgaro|M|Quadríceps|Halteres|L
Agachamento Sumô com Halter|M|Glúteos|Halteres|L
Agachamento com Peso Corporal|M|Quadríceps|Peso corporal|B
Agachamento Sissy|M|Quadríceps|Peso corporal|B
Leg Press 45°|M|Quadríceps|Máquina|L
Leg Press Horizontal|M|Quadríceps|Máquina|L
Leg Press Unilateral|M|Quadríceps|Máquina|L
Cadeira Extensora|M|Quadríceps|Máquina|L
Cadeira Extensora Unilateral|M|Quadríceps|Máquina|L
Avanço (passada) com Halteres|M|Quadríceps|Halteres|L
Avanço com Barra|M|Quadríceps|Barra|L
Afundo Estático|M|Quadríceps|Halteres|L
Passada Reversa|M|Glúteos|Halteres|L
Step-up no Banco|M|Quadríceps|Halteres|L
Mesa Flexora (deitado)|M|Posterior|Máquina|L
Cadeira Flexora (sentado)|M|Posterior|Máquina|L
Flexora em Pé Unilateral|M|Posterior|Máquina|L
Nordic Curl (flexão nórdica)|M|Posterior|Peso corporal|B
Flexão de Joelho na Bola Suíça|M|Posterior|Bola|B
Hip Thrust com Barra|M|Glúteos|Barra|L
Hip Thrust na Máquina|M|Glúteos|Máquina|L
Elevação Pélvica (glute bridge)|M|Glúteos|Peso corporal|B
Elevação Pélvica Unilateral|M|Glúteos|Peso corporal|B
Glúteo na Polia (coice)|M|Glúteos|Polia|L
Glúteo na Máquina (coice)|M|Glúteos|Máquina|L
Abdução de Quadril na Máquina|M|Glúteos|Máquina|L
Abdução na Polia|M|Glúteos|Polia|L
Abdução com Elástico (andar lateral)|M|Glúteos|Elástico|B
Adução na Máquina (cadeira adutora)|M|Adutores|Máquina|L
Adução na Polia|M|Adutores|Polia|L
Pull-through na Polia|M|Glúteos|Polia|L
Kettlebell Swing (musculação)|M|Glúteos|Kettlebell|L
Panturrilha em Pé na Máquina|M|Panturrilha|Máquina|L
Panturrilha Sentado|M|Panturrilha|Máquina|L
Panturrilha no Leg Press|M|Panturrilha|Máquina|L
Panturrilha no Smith|M|Panturrilha|Smith|L
Panturrilha Unilateral com Halter|M|Panturrilha|Halteres|L
Panturrilha no Degrau (peso corporal)|M|Panturrilha|Peso corporal|B
Tibial Anterior (elevação de ponta de pé)|M|Panturrilha|Peso corporal|B
Clean com Halteres|M|Corpo inteiro|Halteres|L
Thruster com Halteres|M|Corpo inteiro|Halteres|L
Esteira — caminhada|C|Cardio|Esteira|A
Esteira — corrida|C|Cardio|Esteira|A
Esteira — caminhada inclinada|C|Cardio|Esteira|A
Esteira — tiros (intervalado)|C|Cardio|Esteira|A
Corrida na rua|C|Cardio|Ao ar livre|A
Corrida — intervalado (tiros)|C|Cardio|Ao ar livre|A
Caminhada ao ar livre|C|Cardio|Ao ar livre|A
Trilha / Hiking|C|Cardio|Ao ar livre|A
Bicicleta ergométrica|C|Cardio|Bicicleta|A
Bicicleta horizontal|C|Cardio|Bicicleta|A
Spinning / Bike indoor|C|Cardio|Bicicleta|A
Ciclismo na rua|C|Cardio|Bicicleta|A
Air Bike (Assault Bike)|C|Cardio|Air bike|A
Elíptico (transport)|C|Cardio|Elíptico|A
Escada (stair climber)|C|Cardio|Escada|A
Simulador de escada (step)|C|Cardio|Máquina|A
Remo ergômetro|C|Cardio|Remo|A
Ski Erg|C|Cardio|Ski Erg|A
Natação — livre|C|Cardio|Piscina|A
Natação — técnica/educativos|C|Cardio|Piscina|A
Hidroginástica|C|Cardio|Piscina|A
Pular corda|C|Cardio|Corda|A
Zona 2 (cardio contínuo leve)|C|Cardio|Qualquer|A
HIIT (intervalado de alta intensidade)|C|Cardio|Qualquer|A
Tabata|C|Cardio|Qualquer|A
Polichinelo|C|Cardio|Peso corporal|A
Dança / Zumba|C|Cardio|Aula|A
Boxe / Muay Thai (saco)|C|Cardio|Saco|A
Futebol / esporte coletivo|C|Cardio|Esporte|A
Beach tennis / tênis|C|Cardio|Esporte|A
Prancha Frontal|K|Core|Peso corporal|T
Prancha Lateral|K|Core|Peso corporal|T
Prancha com Toque no Ombro|K|Core|Peso corporal|B
Prancha Dinâmica (sobe e desce)|K|Core|Peso corporal|B
Prancha com Peso nas Costas|K|Core|Anilha|T
Hollow Hold (canoa)|K|Core|Peso corporal|T
Superman (extensão lombar no solo)|K|Core|Peso corporal|B
Abdominal Supra (crunch)|K|Core|Peso corporal|B
Abdominal Infra (elevação de quadril)|K|Core|Peso corporal|B
Abdominal Bicicleta|K|Core|Peso corporal|B
Abdominal Remador|K|Core|Peso corporal|B
Abdominal Canivete (V-up)|K|Core|Peso corporal|B
Abdominal na Polia (crunch ajoelhado)|K|Core|Polia|L
Abdominal na Máquina|K|Core|Máquina|L
Abdominal Declinado|K|Core|Banco|B
Sit-up|K|Core|Peso corporal|B
Elevação de Pernas Deitado|K|Core|Peso corporal|B
Elevação de Pernas na Barra (hanging leg raise)|K|Core|Barra fixa|B
Elevação de Joelhos na Barra|K|Core|Barra fixa|B
Elevação de Pernas na Paralela (captain's chair)|K|Core|Máquina|B
Toes to Bar (core)|K|Core|Barra fixa|B
Roda Abdominal (ab wheel)|K|Core|Roda|B
Dead Bug|K|Core|Peso corporal|B
Bird Dog (perdigueiro)|K|Core|Peso corporal|B
Pallof Press|K|Core|Polia|L
Woodchopper na Polia (lenhador)|K|Core|Polia|L
Rotação Russa (russian twist)|K|Core|Anilha|B
Mountain Climber (escalador)|K|Core|Peso corporal|B
Abdominal Oblíquo Lateral|K|Core|Peso corporal|B
Inclinação Lateral com Halter|K|Core|Halteres|L
Farmer Carry Unilateral (suitcase carry)|K|Core|Halteres|T
L-Sit|K|Core|Peso corporal|T
Dragon Flag|K|Core|Banco|B
Ab Mat Sit-up|K|Core|Ab mat|B
Prancha no TRX / Body Saw|K|Core|TRX|T
Pike no TRX|K|Core|TRX|B
Stir the Pot (bola suíça)|K|Core|Bola|T
Back Squat|X|Levantamento|Barra|L
Front Squat|X|Levantamento|Barra|L
Overhead Squat|X|Levantamento|Barra|L
Deadlift|X|Levantamento|Barra|L
Sumo Deadlift High Pull|X|Levantamento|Barra|L
Strict Press|X|Levantamento|Barra|L
Push Press (CF)|X|Levantamento|Barra|L
Push Jerk|X|Levantamento|Barra|L
Split Jerk|X|LPO|Barra|L
Clean (power clean)|X|LPO|Barra|L
Squat Clean|X|LPO|Barra|L
Hang Power Clean|X|LPO|Barra|L
Clean and Jerk|X|LPO|Barra|L
Snatch (power snatch)|X|LPO|Barra|L
Squat Snatch|X|LPO|Barra|L
Hang Power Snatch|X|LPO|Barra|L
Thruster|X|Levantamento|Barra|L
Cluster|X|LPO|Barra|L
Wall Ball|X|Metcon|Medicine ball|B
Kettlebell Swing (americano)|X|Metcon|Kettlebell|B
Kettlebell Swing (russo)|X|Metcon|Kettlebell|B
Kettlebell Snatch|X|Metcon|Kettlebell|B
Kettlebell Goblet Squat|X|Metcon|Kettlebell|B
Turkish Get-up|X|Metcon|Kettlebell|B
Dumbbell Snatch|X|Metcon|Halteres|B
Devil Press|X|Metcon|Halteres|B
Man Maker|X|Metcon|Halteres|B
Burpee|X|Ginástica|Peso corporal|B
Burpee Over the Bar|X|Ginástica|Peso corporal|B
Burpee Box Jump Over|X|Ginástica|Caixa|B
Box Jump|X|Ginástica|Caixa|B
Box Step-up|X|Ginástica|Caixa|B
Pull-up Kipping|X|Ginástica|Barra fixa|B
Pull-up Butterfly|X|Ginástica|Barra fixa|B
Chest to Bar|X|Ginástica|Barra fixa|B
Toes to Bar|X|Ginástica|Barra fixa|B
Knees to Elbow|X|Ginástica|Barra fixa|B
Bar Muscle-up|X|Ginástica|Barra fixa|B
Ring Muscle-up|X|Ginástica|Argolas|B
Ring Dip|X|Ginástica|Argolas|B
Ring Row|X|Ginástica|Argolas|B
Handstand Push-up (HSPU)|X|Ginástica|Parede|B
Handstand Walk|X|Ginástica|Peso corporal|B
Handstand Hold|X|Ginástica|Parede|T
Pistol Squat|X|Ginástica|Peso corporal|B
Air Squat|X|Ginástica|Peso corporal|B
Lunges (avanço)|X|Ginástica|Peso corporal|B
Rope Climb (subida na corda)|X|Ginástica|Corda|B
GHD Sit-up|X|Ginástica|GHD|B
Double Under|X|Metcon|Corda|B
Single Under|X|Metcon|Corda|B
Row (remo — calorias/metros)|X|Metcon|Remo|B
Assault Bike (calorias)|X|Metcon|Air bike|B
Ski Erg (calorias/metros)|X|Metcon|Ski Erg|B
Run (corrida — metros)|X|Metcon|Ao ar livre|B
Shuttle Run|X|Metcon|Peso corporal|B
Sled Push (trenó)|X|Metcon|Trenó|B
Sandbag Carry|X|Metcon|Sandbag|B
Wall Walk|X|Ginástica|Parede|B
WOD — AMRAP|X|WOD|Livre|W
WOD — For Time|X|WOD|Livre|W
WOD — EMOM|X|WOD|Livre|W
WOD — Carga máxima (RM)|X|WOD|Livre|W
WOD — Chipper|X|WOD|Livre|W
WOD — Tabata|X|WOD|Livre|W
Benchmark Fran (21-15-9 Thruster 43kg + Pull-up)|X|WOD|Barra|W
Benchmark Cindy (AMRAP 20: 5 pull-up, 10 push-up, 15 air squat)|X|WOD|Peso corporal|W
Benchmark Grace (30 Clean and Jerk 61kg)|X|WOD|Barra|W
Benchmark Helen (3 rounds: 400m, 21 KB swing, 12 pull-up)|X|WOD|Kettlebell|W
Benchmark Murph (1,6km, 100 pull-up, 200 push-up, 300 squat, 1,6km)|X|WOD|Peso corporal|W
Benchmark Karen (150 Wall Ball)|X|WOD|Medicine ball|W
Benchmark Diane (21-15-9 Deadlift 102kg + HSPU)|X|WOD|Barra|W
Benchmark Annie (50-40-30-20-10 Double Under + Sit-up)|X|WOD|Corda|W
Benchmark Isabel (30 Snatch 61kg)|X|WOD|Barra|W
Benchmark Jackie (1000m remo, 50 thruster 20kg, 30 pull-up)|X|WOD|Remo|W
Abdominal 3/4 (sit-up parcial)|K|Core|Peso corporal|B
Moinho Avançado com Kettlebell|K|Core|Kettlebell|L
Abdominal Toque no Calcanhar|K|Core|Peso corporal|B
Rollout com Barra (em pé)|K|Core|Barra|L
Rollout com Barra (de joelhos)|K|Core|Barra|L
Rollout com Barra Apoiado no Banco|K|Core|Barra|L
Inclinação Lateral com Barra|K|Core|Barra|L
Bent Press com Kettlebell|K|Core|Kettlebell|L
Elevação de Quadril com Joelhos Dobrados|K|Core|Peso corporal|B
Abdominal na Polia no Bosu com Inclinação Lateral|K|Core|Polia|L
Abdominal Bottoms Up|K|Core|Peso corporal|B
Prancha com Elevação de Quadril (butt-up)|K|Core|Peso corporal|B
Rotação Judô na Polia|K|Core|Polia|L
Abdominal Infra na Polia|K|Core|Polia|L
Rotação Russa na Polia|K|Core|Polia|L
Abdominal Sentado na Polia|K|Core|Polia|L
Abdominal Casulo|K|Core|Peso corporal|B
Abdominal Cruzado|K|Core|Peso corporal|B
Abdominal Supra com Braços Estendidos|K|Core|Peso corporal|B
Abdominal Supra com Pernas na Bola|K|Core|Peso corporal|B
Abdominal Oblíquo Declinado|K|Core|Peso corporal|B
Abdominal Infra Declinado|K|Core|Peso corporal|B
Moinho com Dois Kettlebells|K|Core|Kettlebell|L
Abdominal Cotovelo no Joelho|K|Core|Peso corporal|B
Abdominal na Bola Suíça|K|Core|Bola suíça|L
Recolhimento de Pernas na Bola Suíça|K|Core|Bola suíça|L
Recolhimento de Pernas no Banco|K|Core|Peso corporal|B
Abdominal Sapo|K|Core|Peso corporal|B
Barra com Abdominal (gorila)|K|Core|Peso corporal|B
Abdominal Janda|K|Core|Peso corporal|B
Figura 8 com Kettlebell|K|Core|Kettlebell|L
Passagem do Kettlebell entre as Pernas|K|Core|Kettlebell|L
Moinho com Kettlebell|K|Core|Kettlebell|L
Abdominal Ajoelhado na Polia com Rotação|K|Core|Polia|L
Landmine 180°|K|Core|Barra|L
Recolhimento de Pernas no Solo|K|Core|Peso corporal|B
Abdominal Oblíquo|K|Core|Peso corporal|B
Inclinação Lateral na Polia Alta|K|Core|Polia|L
Arremesso de Medicine Ball com Um Braço|K|Core|Medicine ball|L
Abdominal Otis-up|K|Core|Anilha|L
Pallof Press com Rotação|K|Core|Polia|L
Rotação com Anilha|K|Core|Anilha|L
Abdominal com Desenvolvimento|K|Core|Barra|L
Rotação Sentado com Barra|K|Core|Barra|L
Recolhimento de Pernas Sentado no Banco|K|Core|Peso corporal|B
Canivete Lateral|K|Core|Peso corporal|B
Abdominal Infra no Smith|K|Core|Smith|L
Spell Caster com Halteres|K|Core|Halteres|L
Rastejo do Homem-Aranha|K|Core|Peso corporal|B
Levantamento Diagonal na Polia|K|Core|Polia|L
Abdominal em Pé na Polia (corda)|K|Core|Polia|L
Rollout no TRX|K|Core|TRX|L
Abdominal Infra no TRX|K|Core|TRX|L
Abdominal Grupado|K|Core|Peso corporal|B
Inclinação Lateral na Bola Suíça|K|Core|Bola suíça|L
Abdominal Supra com Peso|K|Core|Medicine ball|L
Abdominal Declinado com Elástico|K|Core|Elástico|L
Sprint Suspenso na Barra|K|Core|Barra fixa|B
Adução de Quadril com Elástico|M|Adutores|Elástico|B
Rosca Deitado no Banco Inclinado com Barra|M|Bíceps|Barra|L
Rosca Scott na Polia|M|Bíceps|Polia|L
Rosca Direta Pegada Fechada (Barra EZ)|M|Bíceps|Barra EZ|L
Rosca Pegada Fechada com Barra EZ e Elástico|M|Bíceps|Barra EZ|L
Rosca Direta Pegada Fechada (barra)|M|Bíceps|Barra|L
Rosca Martelo Cruzada|M|Bíceps|Halteres|L
Rosca Arrastada (drag curl)|M|Bíceps|Barra|L
Rosca Deitado de Barriga no Banco Inclinado|M|Bíceps|Halteres|L
Rosca Inclinada com Pegada Deslocada|M|Bíceps|Halteres|L
Rosca na Polia Alta (duplo bíceps)|M|Bíceps|Polia|L
Rosca Martelo no Banco Inclinado|M|Bíceps|Halteres|L
Rosca Inclinada Aberta|M|Bíceps|Halteres|L
Rosca Deitado na Polia Baixa|M|Bíceps|Polia|L
Rosca Deitado na Polia Alta|M|Bíceps|Polia|L
Rosca Deitado de Barriga no Banco Alto|M|Bíceps|Barra|L
Rosca Deitado com Halteres|M|Bíceps|Halteres|L
Rosca Bíceps na Máquina|M|Bíceps|Máquina|L
Rosca Scott Martelo com Halteres|M|Bíceps|Halteres|L
Rosca Scott Inversa com Barra EZ|M|Bíceps|Barra EZ|L
Rosca Inversa na Polia|M|Bíceps|Polia|L
Rosca Inversa com Anilha|M|Bíceps|Anilha|L
Rosca Concentrada com Barra (sentado)|M|Bíceps|Barra|L
Rosca Sentado com Halteres|M|Bíceps|Halteres|L
Rosca Aberta Sentado com Halteres|M|Bíceps|Halteres|L
Rosca Concentrada em Pé|M|Bíceps|Halteres|L
Rosca Inversa com Halteres|M|Bíceps|Halteres|L
Rosca Aberta em Pé com Halteres|M|Bíceps|Halteres|L
Rosca Unilateral na Polia Baixa|M|Bíceps|Polia|L
Rosca Unilateral Apoiado no Banco Inclinado|M|Bíceps|Halteres|L
Rosca Scott com Halteres|M|Bíceps|Halteres|L
Rosca Direta Pegada Aberta|M|Bíceps|Barra|L
Rosca Zottman|M|Bíceps|Halteres|L
Rosca Zottman no Banco Scott|M|Bíceps|Halteres|L
Equilíbrio na Prancha de Equilíbrio|M|Panturrilha|Prancha de equilíbrio|T
Panturrilha Sentado com Barra|M|Panturrilha|Barra|L
Panturrilha na Máquina (calf press)|M|Panturrilha|Máquina|L
Panturrilha em Pé sobre Halter|M|Panturrilha|Halteres|L
Panturrilha com Elástico|M|Panturrilha|Elástico|L
Panturrilha Burrinho (donkey)|M|Panturrilha|Máquina|L
Panturrilha Sentado Unilateral com Halter|M|Panturrilha|Halteres|L
Panturrilha em Pé com Balanço|M|Panturrilha|Barra|L
Tibial no Smith (panturrilha inversa)|M|Panturrilha|Smith|L
Panturrilha em Pé com Barra|M|Panturrilha|Barra|L
Supino no Chão Alternado com Kettlebell|M|Peito|Kettlebell|L
Volta ao Mundo com Halteres|M|Peito|Halteres|L
Supino Guilhotina|M|Peito|Barra|L
Supino com Elástico|M|Peito|Elástico|L
Crucifixo no Solo com Barras|M|Peito|Barra EZ|L
Supino Sentado na Polia|M|Peito|Polia|L
Cruz de Ferro na Polia|M|Peito|Polia|L
Flexão Relógio|M|Peito|Peso corporal|B
Crossover com Elástico|M|Peito|Elástico|L
Crucifixo Declinado com Halteres|M|Peito|Halteres|L
Supino Declinado no Smith|M|Peito|Smith|L
Supino com Halteres Pegada Neutra|M|Peito|Halteres|L
Supino no Chão Unilateral com Kettlebell (amplitude maior)|M|Peito|Kettlebell|L
Crucifixo Reto na Polia|M|Peito|Polia|L
Elevação Frontal com Pullover|M|Peito|Barra|L
Supino Inclinado com Halteres Pegada Neutra|M|Peito|Halteres|L
Supino Inclinado na Polia|M|Peito|Polia|L
Crucifixo Inclinado na Polia|M|Peito|Polia|L
Crucifixo Inclinado com Rotação|M|Peito|Halteres|L
Flexão Inclinada com Pegada Invertida|M|Peito|Peso corporal|B
Flexão Inclinada Aberta|M|Peito|Peso corporal|B
Limpador Isométrico|M|Peito|Peso corporal|B
Supino no Chão com Perna Cruzada (kettlebell)|M|Peito|Kettlebell|L
Supino na Máquina Articulada|M|Peito|Máquina|L
Supino Declinado na Máquina Articulada|M|Peito|Máquina|L
Supino Unilateral com Halter|M|Peito|Halteres|L
Crucifixo Unilateral com Halter|M|Peito|Halteres|L
Supino no Chão Unilateral com Kettlebell|M|Peito|Kettlebell|L
Flexão Pliométrica com Kettlebell|M|Peito|Kettlebell|B
Flexão com Prancha Lateral|M|Peito|Peso corporal|B
Flexão Aberta|M|Peito|Peso corporal|B
Flexão com Pés na Bola Suíça|M|Peito|Bola suíça|B
Flexão Alternando Pegada Fechada e Aberta|M|Peito|Peso corporal|B
Crossover Unilateral|M|Peito|Polia|L
Flexão com Um Braço|M|Peito|Peso corporal|B
Supino em Pé na Polia|M|Peito|Polia|L
Flexão no TRX|M|Peito|TRX|B
Svend Press (com anilhas)|M|Peito|Anilha|L
Supino Reto Pegada Aberta|M|Peito|Barra|L
Supino Declinado Pegada Aberta|M|Peito|Barra|L
Pullover Declinado com Barra|M|Peito|Barra|L
Clean Invertido com Kettlebell (bottoms-up)|M|Antebraço|Kettlebell|L
Rosca de Punho na Polia|M|Antebraço|Polia|L
Pronação de Punho com Halter (deitado)|M|Antebraço|Halteres|L
Supinação de Punho com Halter (deitado)|M|Antebraço|Halteres|L
Rosca de Dedos com Barra|M|Antebraço|Barra|L
Rosca de Punho Inversa com Halteres no Banco|M|Antebraço|Halteres|L
Rosca de Punho com Halteres no Banco|M|Antebraço|Halteres|L
Pinça com Anilhas|M|Antebraço|Anilha|T
Rosca de Punho Inversa Sentado com Halteres|M|Antebraço|Halteres|L
Rosca de Punho Sentado com Halteres|M|Antebraço|Halteres|L
Rosca de Punho Inversa Unilateral|M|Antebraço|Halteres|L
Rosca de Punho Unilateral|M|Antebraço|Halteres|L
Pegada de Anilha em Pé|M|Antebraço|Anilha|T
Rosca de Punho com Barra por Trás|M|Antebraço|Barra|L
Rolo de Punho|M|Antebraço|Rolo de punho|L
Rotação de Punho com Barra|M|Antebraço|Barra|L
Equilíbrio de Bruços na Bola Suíça|M|Glúteos|Bola suíça|T
Batida de Pernas de Bruços no Banco|M|Glúteos|Peso corporal|B
Coice de Glúteo no Solo|M|Glúteos|Peso corporal|B
Extensão de Quadril com Elástico|M|Glúteos|Elástico|L
Elevação de Perna em Pé|M|Glúteos|Peso corporal|B
Elevação Pélvica na Bola Suíça|M|Glúteos|Bola suíça|L
Step-up com Elevação de Joelho|M|Glúteos|Peso corporal|B
Clean Alternado com Kettlebells|X|Metcon|Kettlebell|L
Clean com Kettlebell a partir do Chão|X|Metcon|Kettlebell|L
Clean Suspenso com Kettlebell|X|Metcon|Kettlebell|L
Stiff Unilateral com Kettlebell|M|Posterior|Kettlebell|L
Avanço com Passagem de Kettlebell|M|Posterior|Kettlebell|L
Clean Unilateral com Kettlebell|X|Metcon|Kettlebell|L
Clean com Kettlebell na Palma da Mão|X|Metcon|Kettlebell|L
Deslizamento de Posterior no Solo|M|Posterior|Toalha|B
Flexora Manual com Parceiro|M|Posterior|Peso corporal|B
Hiperextensão Reversa|M|Posterior|Máquina|L
Flexora Sentado com Elástico|M|Posterior|Elástico|L
Power Clean Suspenso no Smith|M|Posterior|Smith|L
Stiff no Smith|M|Posterior|Smith|L
Puxada de Snatch (snatch pull)|X|LPO|Barra|L
Pullover com Barra|M|Costas|Barra|L
Pullover na Polia Deitado no Banco Inclinado|M|Costas|Polia|L
Puxada Frontal Pegada Fechada|M|Costas|Polia|L
Puxada Cruzada na Polia Alta|M|Costas|Polia|L
Barra Fixa Gironda (até o esterno)|M|Costas|Barra fixa|B
Remada Ajoelhado na Polia Alta|M|Costas|Polia|L
Remada Unilateral Ajoelhado na Polia Alta|M|Costas|Polia|L
Ponte de Londres (corda)|M|Costas|Corda|B
Barra Fixa Rocky (frente e nuca)|M|Costas|Barra fixa|B
Remada Shotgun na Polia|M|Costas|Polia|L
Barra Fixa Lado a Lado|M|Costas|Barra fixa|B
Puxada por Trás da Nuca|M|Costas|Polia|L
Barra Fixa por Trás da Nuca|M|Costas|Barra fixa|B
Hiperextensão Lombar no Banco Reto|M|Costas|Peso corporal|B
Good Morning com Pernas Estendidas|M|Costas|Barra|L
Hiperextensão na Bola Suíça com Peso|M|Costas|Bola suíça|L
Remada Alternada com Kettlebells|M|Costas|Kettlebell|L
Remada Renegada com Kettlebells|M|Costas|Kettlebell|L
Remada Unilateral na Barra (landmine)|M|Costas|Barra|L
Remada Grupada na Barra|M|Costas|Barra fixa|B
Remada Alta na Máquina Articulada|M|Costas|Máquina|L
Remada Deitado com Barra Curva|M|Costas|Barra|L
Encolhimento de Escápulas no Banco Inclinado|M|Costas|Halteres|L
Barra Fixa Pegada Mista|M|Costas|Barra fixa|B
Barra Fixa com Um Braço (assistida por toalha)|M|Costas|Barra fixa|B
Remada Unilateral com Kettlebell|M|Costas|Kettlebell|L
Remada no Trenó|M|Costas|Trenó|B
Remada Curvada no Smith|M|Costas|Smith|L
Remada em Pé no Banco com Barra|M|Costas|Barra|L
Remada no TRX|M|Costas|TRX|B
Remada Curvada com Kettlebells|M|Costas|Kettlebell|L
Isometria de Pescoço (frente e trás)|M|Pescoço|Peso corporal|T
Isometria de Pescoço (lados)|M|Pescoço|Peso corporal|T
Extensão de Pescoço com Anilha (de bruços)|M|Pescoço|Anilha|L
Flexão de Pescoço com Anilha (de costas)|M|Pescoço|Anilha|L
Extensão de Pescoço com Arnês|M|Pescoço|Arnês de pescoço|L
Agachamento Hack com Barra (por trás)|M|Quadríceps|Barra|L
Agachamento Lateral com Barra|M|Quadríceps|Barra|L
Agachamento com Barra até o Banco|M|Quadríceps|Barra|L
Step-up com Barra|M|Quadríceps|Barra|L
Avanço Caminhando com Barra|M|Quadríceps|Barra|L
Box Squat com Correntes|M|Quadríceps|Barra|L
Terra na Polia|M|Quadríceps|Polia|L
Agachamento Cadeira (sentado no ar)|M|Quadríceps|Máquina|L
Agachamento com Halteres|M|Quadríceps|Halteres|L
Agachamento com Halteres até o Banco|M|Quadríceps|Halteres|L
Passada Reversa com Pé Elevado (barra)|M|Quadríceps|Barra|L
Agachamento com Salto|M|Quadríceps|Peso corporal|B
Agachamento Frontal até o Banco|M|Quadríceps|Barra|L
Agachamento Frontal com Dois Kettlebells|M|Quadríceps|Kettlebell|L
Flexão de Quadril com Elástico|M|Quadríceps|Elástico|L
Agachamento Jefferson|M|Quadríceps|Barra|L
Terra na Máquina Articulada|M|Quadríceps|Máquina|L
Avanço com Salto no Smith|M|Quadríceps|Smith|L
Agachamento Deitado na Máquina|M|Quadríceps|Máquina|L
Agachamento Hack Pés Juntos|M|Quadríceps|Máquina|L
Leg Press Pés Juntos|M|Quadríceps|Máquina|L
Agachamento com Barra Pés Juntos|M|Quadríceps|Barra|L
Agachamento Unilateral com Barra (pé no banco)|M|Quadríceps|Barra|L
Agachamento Overhead Unilateral com Kettlebell|M|Quadríceps|Kettlebell|L
Terra Lateral Unilateral|M|Quadríceps|Barra|L
Agachamento Unilateral na Caixa Alta|M|Quadríceps|Caixa|L
Leg Press no Smith|M|Quadríceps|Smith|L
Agachamento Pistol no Smith|M|Quadríceps|Smith|L
Agachamento Búlgaro no Smith|M|Quadríceps|Smith|L
Agachamento de Velocidade|M|Quadríceps|Barra|L
Squat Jerk|X|LPO|Barra|L
Agachamento Movendo a Anilha|M|Quadríceps|Barra|L
Agachamento com Elástico|M|Quadríceps|Elástico|L
Agachamento Búlgaro no TRX|M|Quadríceps|TRX|B
Levantamento Terra com Barra Hexagonal|M|Quadríceps|Barra hexagonal|L
Agachamento com Salto e Carga|M|Quadríceps|Barra|L
Agachamento com Cinto de Carga|M|Quadríceps|Cinto de carga|L
Agachamento com Barra Pés Afastados|M|Quadríceps|Barra|L
Agachamento Zercher|M|Quadríceps|Barra|L
Desenvolvimento Alternado na Polia|M|Ombros|Polia|L
Desenvolvimento Alternado com Kettlebell|M|Ombros|Kettlebell|L
Press Antigravidade|M|Ombros|Barra|L
Crucifixo Inverso com Elástico|M|Ombros|Elástico|L
Band Pull Apart (abrir elástico)|M|Ombros|Elástico|L
Elevação de Ombro no Banco Inclinado com Barra|M|Ombros|Barra|L
Remada para Deltoide Posterior com Barra|M|Ombros|Barra|L
Corda Naval|M|Ombros|Corda naval|T
Crucifixo Inverso Unilateral na Polia Baixa|M|Ombros|Polia|L
Desenvolvimento Bradford|M|Ombros|Barra|L
Rotação Interna na Polia|M|Ombros|Polia|L
Remada para Deltoide Posterior com Corda|M|Ombros|Polia|L
Elevação Lateral Sentado na Polia|M|Ombros|Polia|L
Desenvolvimento na Polia|M|Ombros|Polia|L
Volante com Anilha|M|Ombros|Anilha|L
Clean and Press|X|LPO|Barra|L
Cuban Press|M|Ombros|Halteres|L
Jerk com Dois Kettlebells|X|Metcon|Kettlebell|L
Push Press com Dois Kettlebells|M|Ombros|Kettlebell|L
Snatch com Dois Kettlebells|X|Metcon|Kettlebell|L
Elevação de Ombro no Banco Inclinado com Halteres|M|Ombros|Halteres|L
Crucifixo Inverso Unilateral Deitado|M|Ombros|Halteres|L
Crucifixo Inverso Deitado no Banco Inclinado|M|Ombros|Halteres|L
Desenvolvimento Unilateral com Halter|M|Ombros|Halteres|L
Remada Alta Unilateral com Halter|M|Ombros|Halteres|L
Remada Alta com Halteres|M|Ombros|Halteres|L
Elevação em Y com Halteres (scaption)|M|Ombros|Halteres|L
Rotação Externa com Elástico|M|Ombros|Elástico|L
Elevação Frontal no Banco Inclinado|M|Ombros|Halteres|L
Rotação Interna com Elástico|M|Ombros|Elástico|L
Cruz de Ferro com Halteres|M|Ombros|Halteres|L
Arnold Press com Kettlebell|M|Ombros|Kettlebell|L
Halo com Kettlebell|M|Ombros|Kettlebell|L
Halo com Kettlebell e Extensão Acima da Cabeça|M|Ombros|Kettlebell|L
Navio Pirata com Kettlebell|M|Ombros|Kettlebell|L
Desenvolvimento Sentado no Chão com Kettlebell|M|Ombros|Kettlebell|L
Thruster com Kettlebells|X|Metcon|Kettlebell|L
Landmine Jammer|M|Ombros|Barra|L
Elevação Lateral com Elástico|M|Ombros|Elástico|L
Clean and Jerk Unilateral com Kettlebell|X|Metcon|Kettlebell|L
Jerk Unilateral com Kettlebell|X|Metcon|Kettlebell|L
Desenvolvimento Lateral Unilateral com Kettlebell|M|Ombros|Kettlebell|L
Para Press Unilateral com Kettlebell|M|Ombros|Kettlebell|L
Push Press Unilateral com Kettlebell|M|Ombros|Kettlebell|L
Split Jerk Unilateral com Kettlebell|X|Metcon|Kettlebell|L
Split Snatch Unilateral com Kettlebell|X|Metcon|Kettlebell|L
Elevação Lateral Unilateral com Apoio|M|Ombros|Halteres|L
Elevação Lateral Parcial (power partials)|M|Ombros|Halteres|L
Crucifixo Inverso com Rotação Externa|M|Ombros|Halteres|L
Desenvolvimento Sentado na Polia|M|Ombros|Polia|L
Desenvolvimento Gangorra com Halteres|M|Ombros|Halteres|L
Desenvolvimento com Elástico|M|Ombros|Elástico|L
Elevação Lateral e Frontal Combinadas|M|Ombros|Halteres|L
Elevação Frontal com Um Halter|M|Ombros|Halteres|L
Landmine Jammer Unilateral|M|Ombros|Barra|L
Caminhada para Trás com Trenó (braços acima)|M|Ombros|Trenó|B
Crucifixo Inverso com Trenó|M|Ombros|Trenó|B
Remada Alta Unilateral no Smith|M|Ombros|Smith|L
Desenvolvimento Alternado em Pé|M|Ombros|Halteres|L
Desenvolvimento por Trás da Nuca|M|Ombros|Barra|L
Desenvolvimento em Pé com Halteres|M|Ombros|Halteres|L
Elevação Frontal até Acima da Cabeça|M|Ombros|Halteres|L
Elevação Frontal com Barra até Acima da Cabeça|M|Ombros|Barra|L
Desenvolvimento Unilateral Pegada Neutra|M|Ombros|Halteres|L
Desenvolvimento em Pé Pegada Neutra|M|Ombros|Halteres|L
Elevação Frontal Deitado no Banco Inclinado|M|Ombros|Barra|L
Clean com Dois Kettlebells|X|Metcon|Kettlebell|L
Desenvolvimento com Dois Kettlebells|M|Ombros|Kettlebell|L
Encolhimento com Barra por Trás|M|Trapézio|Barra|L
Encolhimento na Polia|M|Trapézio|Polia|L
Encolhimento na Máquina de Panturrilha|M|Trapézio|Máquina|L
Encolhimento na Máquina Articulada|M|Trapézio|Máquina|L
Barra Escapular|M|Trapézio|Barra fixa|B
Remada Alta no Smith|M|Trapézio|Smith|L
Remada Alta na Polia|M|Trapézio|Polia|L
Remada Alta com Elástico|M|Trapézio|Elástico|L
Tríceps Testa com Elástico|M|Tríceps|Elástico|L
Tríceps na Barra com Peso Corporal|M|Tríceps|Peso corporal|B
Prancha Body-up|M|Tríceps|Peso corporal|B
Tríceps na Polia Deitado no Banco Inclinado|M|Tríceps|Polia|L
Tríceps Testa na Polia|M|Tríceps|Polia|L
Tríceps Unilateral na Polia (pegada supinada)|M|Tríceps|Polia|L
Supino Fechado com Halter|M|Tríceps|Halteres|L
Supino Fechado com Barra EZ|M|Tríceps|Barra EZ|L
Flexão Fechada sobre Halter|M|Tríceps|Peso corporal|B
Supino Fechado Declinado com Tríceps Testa|M|Tríceps|Barra|L
Tríceps Testa Declinado com Halteres|M|Tríceps|Halteres|L
Tríceps Testa Declinado com Barra EZ|M|Tríceps|Barra EZ|L
Tríceps Testa no Banco Inclinado|M|Tríceps|Barra|L
Flexão Inclinada Fechada|M|Tríceps|Peso corporal|B
Tríceps Francês com Kettlebell|M|Tríceps|Kettlebell|L
Tríceps Ajoelhado na Polia|M|Tríceps|Polia|L
Tríceps Deitado na Polia Baixa (corda)|M|Tríceps|Polia|L
Tríceps Testa até Atrás da Cabeça|M|Tríceps|Barra|L
Tríceps Testa até o Queixo|M|Tríceps|Barra EZ|L
Supino no Chão Unilateral com Barra|M|Tríceps|Barra|L
Tríceps Testa Unilateral (pegada pronada)|M|Tríceps|Halteres|L
Tríceps Testa Unilateral (pegada supinada)|M|Tríceps|Halteres|L
Supino Invertido para Tríceps|M|Tríceps|Barra|L
Tríceps Coice Sentado Unilateral|M|Tríceps|Halteres|L
Tríceps Francês com Trenó|M|Tríceps|Trenó|B
Supino Fechado no Smith|M|Tríceps|Smith|L
Tríceps Francês Rápido com Elástico|M|Tríceps|Elástico|L
Tríceps Francês Unilateral na Polia Baixa|M|Tríceps|Polia|L
Tríceps Francês em Pé com Barra|M|Tríceps|Barra|L
Tríceps Francês com Toalha (parceiro)|M|Tríceps|Toalha|B
Tate Press|M|Tríceps|Halteres|L
Supino com Correntes nas Pegadas|M|Peito|Correntes|L
Elevação Pélvica com Barra no Solo|M|Glúteos|Barra|L
Elevação Pélvica com Elástico|M|Glúteos|Elástico|L
Agachamento Ajoelhado|M|Glúteos|Barra|L
Good Morning com Elástico|M|Posterior|Elástico|L
Good Morning com Elástico (pull-through)|M|Posterior|Elástico|L
Glute Ham Raise (máquina GHD)|M|Posterior|Máquina|L
Good Morning a partir do Rack|M|Posterior|Barra|L
Good Morning com Barra Suspensa|M|Posterior|Barra|L
Terra Sumô com Elástico Reverso|M|Posterior|Barra|L
Terra Sumô com Elásticos|M|Posterior|Barra|L
Terra Sumô com Correntes|M|Posterior|Barra|L
Levantamento Terra com Elásticos|M|Costas|Barra|L
Levantamento Terra com Correntes|M|Costas|Barra|L
Levantamento Terra com Déficit|M|Costas|Barra|L
Rack Pull com Elásticos|M|Costas|Barra|L
Levantamento Terra com Elástico Reverso|M|Costas|Barra|L
Good Morning Sentado|M|Costas|Barra|L
Box Squat (agachamento na caixa)|M|Quadríceps|Barra|L
Box Squat com Elásticos|M|Quadríceps|Barra|L
Box Squat com Elástico Reverso|M|Quadríceps|Barra|L
Agachamento com Elástico Reverso|M|Quadríceps|Barra|L
Box Squat de Velocidade|M|Quadríceps|Barra|L
Agachamento com Barra e Elásticos|M|Quadríceps|Barra|L
Agachamento com Correntes|M|Quadríceps|Barra|L
Supino Reto com Correntes|M|Peito|Barra|L
Board Press (supino com tábuas)|M|Peito|Barra|L
Tríceps Testa com Correntes|M|Tríceps|Correntes|L
Supino no Chão com Halteres|M|Tríceps|Halteres|L
Supino no Chão com Barra|M|Tríceps|Barra|L
Supino no Chão com Correntes|M|Tríceps|Barra|L
Supino a partir dos Pinos|M|Peito|Barra|L
Supino com Elástico Reverso|M|Peito|Barra|L
Salto Partindo de Joelhos|X|LPO|Barra|L
Terra de Clean (clean deadlift)|X|LPO|Barra|L
Hang Snatch abaixo do Joelho|X|LPO|Barra|L
Muscle Snatch|X|LPO|Barra|L
Power Clean a partir dos Blocos|X|LPO|Barra|L
Stiff com Déficit|X|LPO|Barra|L
Terra de Snatch (snatch deadlift)|X|LPO|Barra|L
Split Snatch|X|LPO|Barra|L
Stiff com Pernas Afastadas|X|LPO|Barra|L
Puxada de Clean (clean pull)|X|LPO|Barra|L
Clean a partir dos Blocos|X|LPO|Barra|L
Agachamento Frankenstein|X|LPO|Barra|L
Hang Clean abaixo do Joelho|X|LPO|Barra|L
Heaving Snatch Balance|X|LPO|Barra|L
Dip do Jerk|X|LPO|Barra|L
Power Snatch a partir dos Blocos|X|LPO|Barra|L
Snatch Balance|X|LPO|Barra|L
Snatch a partir dos Blocos|X|LPO|Barra|L
Split Clean|X|LPO|Barra|L
Jerk Balance|X|LPO|Barra|L
Push Press por Trás da Nuca|X|LPO|Barra|L
Encaixe da Barra nos Ombros (rack delivery)|X|LPO|Barra|L
Encolhimento de Clean|X|LPO|Barra|L
Encolhimento de Snatch|X|LPO|Barra|L
Arrasto de Trenó com Empurrada|X|Metcon|Trenó|B
Carregamento de Rickshaw|X|Metcon|Rickshaw|B
Escada de Força|X|Metcon|Implemento|B
Treino de Pedra Atlas|X|Metcon|Pedra atlas|B
Pedra Atlas|X|Metcon|Pedra atlas|B
Levantamento Terra com Barra Grossa (axle)|X|Metcon|Barra grossa|L
Carregamento de Barril|X|Metcon|Barril|B
Arrasto de Trenó para Trás|X|Metcon|Trenó|B
Arrasto de Trenó em Quatro Apoios|X|Metcon|Trenó|B
Levantamento Terra de Carro|X|Metcon|Implemento|B
Roda de Conan|X|Metcon|Implemento|B
Levantamento Terra no Rickshaw|X|Metcon|Rickshaw|B
Carregamento de Saco de Areia|X|Metcon|Sandbag|B
Arrasto de Trenó com Colete|X|Metcon|Trenó|B
Virada de Pneu|X|Metcon|Pneu|B
Caminhada com Yoke|X|Metcon|Yoke|B
Circus Bell (halter gigante)|X|Metcon|Implemento|B
Crucifixo Estático (strongman)|X|Metcon|Halteres|T
Levantamento de Tora (log lift)|X|Metcon|Tora|B
Passe com Giro de Medicine Ball (parceiro)|X|Pliometria|Medicine ball|B
Marretada no Pneu|X|Pliometria|Marreta|B
Arremesso Deitado com Um Braço|X|Pliometria|Medicine ball|B
Arremesso Deitado com Dois Braços|X|Pliometria|Medicine ball|B
Carioca Rápido|X|Pliometria|Peso corporal|B
Salto Lateral (bound)|X|Pliometria|Peso corporal|B
Salto Lateral na Caixa|X|Pliometria|Caixa|B
Saltos Laterais sobre Cones|X|Pliometria|Cones|B
Passe de Peito Contínuo (medicine ball)|X|Pliometria|Medicine ball|B
Passe de Peito Ajoelhado (medicine ball)|X|Pliometria|Medicine ball|B
Passe de Peito a partir de 3 Apoios|X|Pliometria|Medicine ball|B
Passe de Peito com Saída em Corrida|X|Pliometria|Medicine ball|B
Flexão com Queda entre Caixas|X|Pliometria|Caixa|B
Empurrada no Saco de Pancada|X|Pliometria|Saco de pancada|B
Flexão com Salto de Profundidade|X|Pliometria|Caixa|B
Isometria de Peito (mãos juntas)|M|Peito|Peso corporal|T
Passe de Peito com Medicine Ball|X|Pliometria|Medicine ball|B
Flexão Pliométrica|X|Pliometria|Peso corporal|B
Box Jump Contínuo (saltos seguidos)|X|Pliometria|Caixa|B
Skip sobre Caixas|X|Pliometria|Caixa|B
Saltos sobre Barreiras|X|Pliometria|Barreiras|B
Salto Grupado|X|Pliometria|Peso corporal|B
Técnica de Saída de Corrida em 3 Partes|X|Pliometria|Peso corporal|B
Educativo de Aceleração na Parede|X|Pliometria|Peso corporal|B
Educativo de Corrida (garra)|X|Pliometria|Peso corporal|B
Swing Vertical com Halter|X|Pliometria|Halteres|B
Arremesso de Medicine Ball acima da Cabeça|X|Pliometria|Medicine ball|B
Slam Ball (arremesso no chão)|X|Pliometria|Medicine ball|B
Salto Diagonal Alternado|X|Pliometria|Peso corporal|B
Salto sobre o Banco|X|Pliometria|Banco|B
Troca de Pés no Banco (sprint)|X|Pliometria|Banco|B
Salto de Profundidade para Caixa Alta|X|Pliometria|Caixa|B
Salto Chutando o Glúteo|X|Pliometria|Peso corporal|B
Salto na Caixa Partindo Sentado (com halter)|X|Pliometria|Caixa|B
Skipping Rápido|X|Pliometria|Peso corporal|B
Salto de Profundidade|X|Pliometria|Caixa|B
Salto Rápido na Caixa|X|Pliometria|Caixa|B
Salto Foguete|X|Pliometria|Peso corporal|B
Salto Tesoura|X|Pliometria|Peso corporal|B
Salto Lateral com Arrancada|X|Pliometria|Cones|B
Salto Lateral em Distância|X|Pliometria|Peso corporal|B
Troca Lateral sobre a Caixa|X|Pliometria|Caixa|B
Salto Unilateral Chutando o Glúteo|X|Pliometria|Peso corporal|B
Impulsão Unilateral na Caixa|X|Pliometria|Caixa|B
Educativo de Arrancada com Cone|X|Pliometria|Cones|B
Saltos Unilaterais Progressivos|X|Pliometria|Cones|B
Salto Lateral Unilateral|X|Pliometria|Cones|B
Salto Unilateral na Caixa (lateral)|X|Pliometria|Caixa|B
Salto em Distância Parado|X|Pliometria|Peso corporal|B
Salto Estrela|X|Pliometria|Peso corporal|B
Salto Cruzado sobre a Caixa|X|Pliometria|Caixa|B
Arremesso de Medicine Ball para Trás|X|Pliometria|Medicine ball|B
Educativo de Braços Ajoelhado|X|Pliometria|Peso corporal|B
Arremesso de Medicine Ball de Baixo para Cima|X|Pliometria|Medicine ball|B
Passe de Retorno a partir da Base|X|Pliometria|Medicine ball|B
Arremesso em Pé acima da Cabeça|X|Pliometria|Medicine ball|B
Arremesso de Peito Deitado|X|Pliometria|Medicine ball|B
Patinação|C|Cardio|Patins|A
Boxe de Sombra (shadow boxing)|C|Cardio|Peso corporal|A
Extensão Lombar no Solo|S|Core|Peso corporal|T
Alongamento com Braços acima da Cabeça|S|Core|Peso corporal|T
Abdominal Tesoura|K|Core|Peso corporal|B
Alongamento Lateral Sentado|S|Core|Peso corporal|T
Alongamento Lateral em Pé|S|Core|Peso corporal|T
Vácuo Abdominal|K|Core|Peso corporal|T
Abdominal Toque nos Pés|K|Core|Peso corporal|B
Rotação de Tronco com Bola|S|Core|Bola suíça|T
Círculos de Quadril em Quatro Apoios|S|Glúteos|Peso corporal|T
Alongamento de Banda Iliotibial e Glúteo|S|Glúteos|Faixa|T
Liberação da Banda Iliotibial com Rolo|S|Glúteos|Rolo de liberação|T
Alongamento Cruzado Deitado|S|Glúteos|Peso corporal|T
Círculos de Quadril em Pé|S|Glúteos|Peso corporal|T
Moinho Deitado (rotação de quadril)|S|Glúteos|Peso corporal|T
Liberação de Adutores com Rolo|S|Adutores|Rolo de liberação|T
Alongamento de Adutores com Parceiro|S|Adutores|Peso corporal|T
Alongamento de Virilha e Costas|S|Adutores|Peso corporal|T
Groiners (avanço saltado de virilha)|S|Adutores|Peso corporal|B
Alongamento de Virilha Deitado|S|Adutores|Outros|T
Elevação Lateral de Perna (balanço)|S|Adutores|Peso corporal|B
Alongamento de Virilha Deitado de Lado|S|Adutores|Peso corporal|T
Liberação do Braquial com Rolo|S|Bíceps|Rolo de liberação|T
Alongamento de Bíceps Sentado com Parceiro|S|Bíceps|Peso corporal|T
Alongamento de Bíceps em Pé|S|Bíceps|Peso corporal|T
Círculos de Tornozelo|S|Panturrilha|Peso corporal|B
Liberação do Tibial Anterior com Rolo|S|Panturrilha|Rolo de mão|T
Alongamento de Panturrilha com Antebraços na Parede|S|Panturrilha|Peso corporal|T
Alongamento de Panturrilha com Mãos na Parede|S|Panturrilha|Peso corporal|T
Liberação de Panturrilha com Rolo|S|Panturrilha|Rolo de liberação|T
Liberação da Sola do Pé|S|Panturrilha|Bolinha|T
Círculos de Joelho|S|Panturrilha|Peso corporal|B
Alongamento dos Fibulares|S|Panturrilha|Faixa|T
Liberação dos Fibulares com Rolo|S|Panturrilha|Rolo de liberação|T
Alongamento do Tibial Posterior|S|Panturrilha|Faixa|T
Alongamento de Panturrilha Sentado|S|Panturrilha|Peso corporal|T
Alongamento de Panturrilha em Pé (gastrocnêmio)|S|Panturrilha|Peso corporal|T
Alongamento de Sóleo e Tendão de Aquiles|S|Panturrilha|Peso corporal|T
Alongamento de Peito com Mãos na Nuca|S|Peito|Peso corporal|T
Alongamento de Peito e Ombro com Bastão|S|Peito|Bastão|T
Alongamento de Peito na Bola Suíça|S|Peito|Bola suíça|T
Alongamento Dinâmico de Peito|S|Peito|Peso corporal|B
Alongamento Cotovelos para Trás|S|Peito|Peso corporal|T
Alongamento de Antebraço Ajoelhado|S|Antebraço|Peso corporal|T
Círculos de Punho|S|Antebraço|Peso corporal|B
Alongamento de Glúteo (tornozelo no joelho)|S|Glúteos|Peso corporal|T
Joelho Cruzado sobre o Corpo|S|Glúteos|Peso corporal|T
Alongamento de Glúteo Deitado com Parceiro|S|Glúteos|Peso corporal|T
Joelho ao Peito|S|Glúteos|Peso corporal|T
Liberação do Piriforme com Rolo|S|Glúteos|Rolo de liberação|T
Alongamento de Glúteo Sentado|S|Glúteos|Peso corporal|T
Alongamento 90/90 do Posterior|S|Posterior|Peso corporal|B
Alongamento de Perna Estendida na Cadeira|S|Posterior|Cadeira|T
Balanço de Perna à Frente|S|Posterior|Peso corporal|B
Alongamento de Posterior com Faixa|S|Posterior|Faixa|T
Liberação de Posterior com Rolo|S|Posterior|Rolo de liberação|T
Minhoca (inchworm)|S|Posterior|Peso corporal|B
Alongamento de Virilha com Faixa|S|Posterior|Faixa|T
Alongamento de Posterior com Perna Elevada|S|Posterior|Peso corporal|T
Alongamento de Posterior com Parceiro|S|Posterior|Peso corporal|T
Alongamento do Corredor|S|Posterior|Peso corporal|T
Alongamento de Posterior Sentado|S|Posterior|Peso corporal|T
Alongamento de Posterior e Panturrilha com Faixa|S|Posterior|Faixa|T
Avanço Alternado Saltado (dinâmico)|S|Posterior|Peso corporal|B
Alongamento de Posterior e Panturrilha em Pé|S|Posterior|Faixa|T
Toque nos Pés em Pé|S|Posterior|Peso corporal|T
Alongamento de Pernas Abertas (straddle)|S|Posterior|Peso corporal|T
Abraço nas Pernas Sentado|S|Posterior|Peso corporal|T
O Melhor Alongamento do Mundo|S|Posterior|Peso corporal|B
Alongamento Lateral na Cadeira|S|Costas|Cadeira|T
Alongamento Dinâmico de Costas|S|Costas|Peso corporal|B
Liberação do Dorsal com Rolo|S|Costas|Rolo de liberação|T
Alongamento de Dorsal na Parede|S|Costas|Peso corporal|T
Suspensão com Uma Mão|S|Costas|Barra fixa|T
Alongamento de Dorsal com Parceiro|S|Costas|Peso corporal|T
Alongamento Lateral Deitado no Chão|S|Costas|Peso corporal|T
Alongamento do Gato|S|Costas|Peso corporal|T
Postura da Criança|S|Costas|Peso corporal|T
Passada Reversa Cruzada|S|Costas|Peso corporal|B
Alongamento do Bailarino (torção sentado)|S|Costas|Peso corporal|T
Abraço na Bola Suíça|S|Costas|Bola suíça|T
Joelhos ao Peito|S|Costas|Peso corporal|T
Liberação da Lombar com Rolo|S|Costas|Rolo de liberação|T
Retroversão até a Ponte|S|Costas|Peso corporal|B
Pirâmide na Bola Suíça|S|Costas|Bola suíça|T
Báscula de Quadril em Pé|S|Costas|Peso corporal|B
Torção de Tronco em Pé|S|Costas|Peso corporal|T
Liberação dos Romboides com Rolo|S|Costas|Rolo de liberação|T
Torção de Coluna Sentado|S|Costas|Peso corporal|T
Alongamento da Parte Alta das Costas|S|Costas|Peso corporal|T
Queixo ao Peito|S|Pescoço|Peso corporal|T
Liberação do Pescoço com Rolo|S|Pescoço|Rolo de mão|T
Alongamento Lateral de Pescoço|S|Pescoço|Peso corporal|T
Alongamento de Quadríceps em Quatro Apoios|S|Quadríceps|Peso corporal|T
Salto de Sapo|X|Pliometria|Peso corporal|B
Alongamento de Flexor do Quadril e Quadríceps com Faixa|S|Quadríceps|Faixa|T
Cruz de Ferro (alongamento de bruços)|S|Quadríceps|Peso corporal|B
Alongamento de Flexor do Quadril Ajoelhado|S|Quadríceps|Peso corporal|T
Olhando para o Teto|S|Quadríceps|Peso corporal|T
Alongamento de Quadríceps de Bruços com Parceiro|S|Quadríceps|Peso corporal|T
Alongamento de Quadríceps Deitado de Lado|S|Quadríceps|Peso corporal|T
Alongamento de Quadríceps na Beira do Banco|S|Quadríceps|Banco|T
Meio Gafanhoto|S|Quadríceps|Peso corporal|T
Alongamento de Quadríceps com Faixa|S|Quadríceps|Faixa|T
Liberação de Quadríceps com Rolo|S|Quadríceps|Rolo de liberação|T
Elevação de Perna para Trás em Quatro Apoios|S|Quadríceps|Peso corporal|B
Agachamento Sentado (aquecimento)|S|Quadríceps|Peso corporal|B
Alongamento de Quadríceps com Pé no Banco|S|Quadríceps|Banco|T
Alongamento de Flexor do Quadril em Pé|S|Quadríceps|Peso corporal|T
Círculos de Braço|S|Ombros|Peso corporal|B
Alongamento de Peito na Cadeira|S|Ombros|Cadeira|T
Círculos de Cotovelo|S|Ombros|Peso corporal|B
Volta ao Mundo com Bastão|S|Ombros|Bastão|B
Alongamento de Ombro Anterior com Parceiro|S|Ombros|Peso corporal|T
Círculos de Ombro|S|Ombros|Peso corporal|B
Elevação de Ombros (soltura)|S|Ombros|Peso corporal|B
Alongamento de Ombro Cruzado|S|Ombros|Peso corporal|T
Puxada de Punho Lateral|S|Ombros|Peso corporal|T
Alongamento para Cima|S|Ombros|Peso corporal|T
Alongamento de Tríceps Cruzado|S|Tríceps|Peso corporal|T
Alongamento de Tríceps atrás da Cabeça|S|Tríceps|Peso corporal|T`;
const KIND={L:'load',B:'bw',T:'time',A:'cardio',W:'wod'},CATN={M:'Musculação',C:'Cardio',K:'Core',X:'Crossfit',S:'Alongamento'};
const KIND_LABEL={load:'Carga × reps',bw:'Peso corporal (reps)',time:'Tempo (segundos)',cardio:'Cardio (tempo/distância)',wod:'WOD (pontuação)'};
const KIND_ICON={load:'🏋️',bw:'🤸',time:'⏱️',cardio:'🏃',wod:'🔥'};
const CATALOG=CATALOG_RAW.split('\n').map((l,i)=>{const[n,c,g,e,k]=l.split('|');return{id:'c_'+n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),name:n,cat:CATN[c],grp:g,eq:e,kind:KIND[k]}});
/* Os 300 primeiros são o catálogo original do app; os seguintes vieram da base aberta (dez/2026) e ficam marcados com ext. */
const CATALOG_ORIG=300;CATALOG.forEach((c,i)=>{if(i>=CATALOG_ORIG)c.ext=1});

/* ===== Modelos de treinos (sequências prontas) =====
   Cada exercício: [nome no banco, séries, reps, descanso(seg)] — RIR padrão 2 (core sem RIR). */
const WORKOUT_TEMPLATES={
  hip7:{name:'Hipertrofia PPL 7 treinos · Push A/B, Pull A/B, Legs A/B, Full Body',sessions:[{"name": "Push A", "groups": "Peitoral · Deltóide Ant/Lat · Tríceps", "duration": "85 min", "notes": "Cargas máximas da semana", "cardio": "Zona 2 — 30 min (tarde) · 60–70% FCmax — Após musculação ou separado", "ex": [{"n": "Supino Reto com Barra", "c": "Supino Reto com Barra", "sets": 4, "reps": "6–8", "rir": "RIR 2", "rest": "2–3 min", "restSec": 150, "inc": 2.5, "why": "Maior carga absoluta p/ peitoral; curva de resistência favorável"}, {"n": "Supino Inclinado c/ Halteres", "c": "Supino Inclinado com Halteres", "sets": 3, "reps": "8–10", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Ênfase em peitoral superior; ROM maior que barra"}, {"n": "Crossover Polia Alta", "c": "Crossover Polia Alta", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Resistência máxima no pico — complementa supino"}, {"n": "Desenvolvimento c/ Halteres", "c": "Desenvolvimento com Halteres", "sets": 4, "reps": "8–10", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Ativação superior de deltóide ant.; amplitude assimétrica"}, {"n": "Elevação Lateral com Cabos", "c": "Elevação Lateral na Polia", "sets": 4, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Cabo mantém tensão constante no pico"}, {"n": "Tríceps Testa Barra EZ", "c": "Tríceps Testa com Barra EZ", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Trabalha tríceps em comprimento — longa porção alongada"}, {"n": "Tríceps Polia (corda)", "c": "Tríceps Pulley (corda)", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Finalização em pump; separação enfatiza porção lateral"}]}, {"name": "Pull A", "groups": "Costas · Bíceps · Deltóide Post.", "duration": "85 min", "notes": "Crossfit compatível à tarde", "cardio": "Crossfit (tarde/noite) ✓ · Alta — Perna não foi treinada — seguro", "ex": [{"n": "Barra Fixa com Carga (pronada)", "c": "Barra Fixa com Carga", "sets": 4, "reps": "6–8", "rir": "RIR 2", "rest": "2–3 min", "restSec": 150, "inc": 2.5, "why": "Motor primário para largura dorsal; carga axial ativa redondo"}, {"n": "Remada Curvada Barra Supinada", "c": "Remada Curvada com Barra Supinada", "sets": 4, "reps": "8–10", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Espessura lombar médio; supinação recruta borda interna"}, {"n": "Remada Unilateral c/ Haltere", "c": "Remada Unilateral com Halter (serrote)", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Estabiliza core; permite ROM máximo"}, {"n": "Pulldown Corda Neutro", "c": "Pulldown com Corda (braços estendidos)", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Complementar à barra fixa; alongamento controlado"}, {"n": "Crucifixo Inverso na Polia", "c": "Crucifixo Inverso na Polia", "sets": 4, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Deltóide post. subestimado; tensão em todo o arco"}, {"n": "Rosca Direta Barra EZ", "c": "Rosca Direta com Barra EZ", "sets": 3, "reps": "8–10", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Carga composta; EZ reduz estresse no punho"}, {"n": "Rosca Inclinada c/ Halteres", "c": "Rosca Inclinada com Halteres", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Estica cabeça longa do bíceps → mais fibras ativadas"}]}, {"name": "Legs A", "groups": "Quadríceps · Isquios · Glúteos · Panturr.", "duration": "90 min", "notes": "Sem cardio após — crítico", "cardio": "NADA ← crítico · — — Não comprometer recuperação", "ex": [{"n": "Agachamento Livre com Barra", "c": "Agachamento Livre com Barra", "sets": 4, "reps": "6–8", "rir": "RIR 2", "rest": "3 min", "restSec": 180, "inc": 2.5, "why": "Padrão multi-articular; máximo estímulo hormonal"}, {"n": "Leg Press 45°", "c": "Leg Press 45°", "sets": 4, "reps": "10–12", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Sobrecarga de volume pós-agachamento; sem demanda lombar"}, {"n": "Cadeira Extensora (full ROM)", "c": "Cadeira Extensora", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Isolamento de quad; tensão máxima no pico de extensão"}, {"n": "Stiff / Romanian Deadlift", "c": "Levantamento Terra Romeno (Stiff)", "sets": 4, "reps": "8–10", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Isquio em comprimento; alto dano mecânico = hipertrofia"}, {"n": "Flexora Deitada", "c": "Mesa Flexora (deitado)", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Isolamento complementar isquiotibiais"}, {"n": "Panturrilha em Pé (máquina)", "c": "Panturrilha em Pé na Máquina", "sets": 4, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Gastrocnêmio bi-articular; joelho estendido = ativação máx."}, {"n": "Panturrilha Sentada (máquina)", "c": "Panturrilha Sentado", "sets": 3, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Sóleo isolado; joelho flexionado diminui gastrocnêmio"}]}, {"name": "Push B", "groups": "Peitoral · Deltóide · Tríceps (var.)", "duration": "80 min", "notes": "Volume ligeiramente menor", "cardio": "Zona 2 — 30 min (após) · 60–70% FCmax — Imediatamente após a sessão", "ex": [{"n": "Supino Declinado c/ Halteres", "c": "Supino Declinado com Halteres", "sets": 4, "reps": "8–10", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Fibras inferiores do peitoral; ângulo negativo"}, {"n": "Crucifixo Inclinado c/ Halteres", "c": "Crucifixo Inclinado com Halteres", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 1.25, "why": "Tensão no estiramento; maior síntese proteica"}, {"n": "Máquina Chest Press (convergente)", "c": "Chest Press (máquina)", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Curva de resistência crescente; segurança para falha"}, {"n": "Arnold Press", "c": "Arnold Press", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Rotação int.→ext. recruta todas as 3 cabeças do deltóide"}, {"n": "Elevação Lateral Máquina", "c": "Elevação Lateral na Máquina", "sets": 4, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Isola deltóide medial sem compensação lombar"}, {"n": "Tríceps Francês Halter (1 mão)", "c": "Tríceps Francês Unilateral", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Variante p/ longa porção em amplitude aumentada"}, {"n": "Mergulho no Banco (tríceps)", "c": "Mergulho no Banco", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Cotovelos paralelos — menor estresse glenoumeral"}]}, {"name": "Pull B", "groups": "Costas · Bíceps · Rotadores · Face Pull", "duration": "80 min", "notes": "Crossfit compatível à tarde", "cardio": "Crossfit (tarde/noite) ✓ · Alta — Perna não foi treinada — seguro", "ex": [{"n": "Remada Cavalinho na Máquina", "c": "Remada Cavalinho na Máquina", "sets": 4, "reps": "10–12", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Estabilidade scapular; compressão na adução"}, {"n": "Pulldown Pegada Neutra (V-bar)", "c": "Puxada Pegada Neutra (triângulo)", "sets": 4, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Pegada neutra reduz tensão no supinador"}, {"n": "Remada Sentada na Polia", "c": "Remada Sentada na Polia (triângulo)", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Rotação escapular controlada; contração dos rombóides"}, {"n": "Face Pull na Polia", "c": "Face Pull na Polia", "sets": 4, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Saúde do ombro; deltóide post. + rotadores externos"}, {"n": "Rosca Martelo c/ Halteres", "c": "Rosca Martelo", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Braquiorradial + braquial; grossura do braço"}, {"n": "Rosca Scott c/ Barra EZ", "c": "Rosca Scott com Barra EZ", "sets": 3, "reps": "12–15", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Cotovelo apoiado elimina momentum; pico de tensão na contração — substitui spider com execução mais acessível"}]}, {"name": "Legs B", "groups": "Glúteos · Isquios · Adutores · Panturr.", "duration": "85 min", "notes": "Volume moderado", "cardio": "Zona 2 leve 20 min (opcional) · 50–60% FCmax — Apenas se bem recuperado", "ex": [{"n": "Levantamento Terra Sumo", "c": "Levantamento Terra Sumô", "sets": 4, "reps": "5–6", "rir": "RIR 2–3", "rest": "3 min", "restSec": 180, "inc": 2.5, "why": "Ênfase glúteo + adutores; alta demanda SNC"}, {"n": "Hip Thrust com Barra", "c": "Hip Thrust com Barra", "sets": 4, "reps": "8–12", "rir": "RIR 2", "rest": "2 min", "restSec": 120, "inc": 2.5, "why": "Glúteo máximo em contração máxima"}, {"n": "Agachamento Hack na Máquina", "c": "Agachamento Hack (máquina)", "sets": 3, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Quad com joelho anterior; menor demanda de coluna"}, {"n": "Cadeira Flexora Sentado", "c": "Cadeira Flexora (sentado)", "sets": 4, "reps": "10–12", "rir": "RIR 2", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Isquio em comprimento máximo; sentado alonga proximal"}, {"n": "Adutor na Máquina", "c": "Adução na Máquina (cadeira adutora)", "sets": 3, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Adutores = 20% da força no agachamento"}, {"n": "Panturrilha no Leg Press", "c": "Panturrilha no Leg Press", "sets": 4, "reps": "15–20", "rir": "RIR 2", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Semi-flexionado recruta sóleo + gastrocnêmio"}]}, {"name": "Full Body", "groups": "Manutenção + Fraquezas · Volume MEV", "duration": "75 min", "notes": "Foco em grupos fracos", "cardio": "Crossfit (tarde) ← se nec. · Alta — Reduzir 1 série em legs da semana", "ex": [{"n": "Agachamento Goblet (haltere)", "c": "Agachamento Goblet", "sets": 3, "reps": "12–15", "rir": "RIR 3", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Baixa carga lombar; manutenção quad/glúteo"}, {"n": "Barra Fixa (peso corporal/lastro)", "c": "Barra Fixa Pronada", "sets": 3, "reps": "8–10", "rir": "RIR 3", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Manutenção dorsal"}, {"n": "Supino c/ Halteres (moderado)", "c": "Supino Reto com Halteres", "sets": 3, "reps": "10–12", "rir": "RIR 3", "rest": "90 s", "restSec": 90, "inc": 2.5, "why": "Manutenção peitoral"}, {"n": "Face Pull", "c": "Face Pull na Polia", "sets": 3, "reps": "15–20", "rir": "RIR 3", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Saúde do ombro — sempre presente"}, {"n": "Elevação Lateral", "c": "Elevação Lateral com Halteres", "sets": 3, "reps": "15–20", "rir": "RIR 3", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Deltóide medial — 3× na semana ideal"}, {"n": "Rosca Direta", "c": "Rosca Direta com Barra", "sets": 2, "reps": "12–15", "rir": "RIR 3", "rest": "60 s", "restSec": 60, "inc": 2.5, "why": "Manutenção bíceps"}, {"n": "Tríceps Polia", "c": "Tríceps Pulley (barra)", "sets": 2, "reps": "12–15", "rir": "RIR 3", "rest": "60 s", "restSec": 60, "inc": 1.25, "why": "Manutenção tríceps"}]}]},
  split5:{name:'Split 5 treinos · Peito/Tríceps, Costas/Bíceps, Pernas, Ombros/Abdômen, Full Body',sessions:[
    {name:'Peito e Tríceps',groups:'Peito · Tríceps',duration:'60–70 min',ex:[
      ['Supino Reto com Barra',4,'8–12',120],['Supino Inclinado com Halteres',4,'10–12',90],['Crucifixo na Máquina (Peck Deck)',3,'12–15',60],
      ['Crossover Polia Média',3,'12–15',60],['Tríceps Pulley (corda)',4,'10–12',60],['Tríceps Francês com Halter',3,'10–12',60],['Mergulho no Banco',3,'12–15',60]]},
    {name:'Costas e Bíceps',groups:'Costas · Bíceps',duration:'60–70 min',ex:[
      ['Puxada Frontal Pronada',4,'8–12',90],['Remada Curvada com Barra Pronada',4,'8–12',120],['Remada Sentada na Polia (triângulo)',3,'10–12',90],
      ['Pulldown com Corda (braços estendidos)',3,'12–15',60],['Rosca Direta com Barra',4,'10–12',60],['Rosca Alternada com Halteres',3,'10–12',60],['Rosca Martelo',3,'12–15',60]]},
    {name:'Pernas e Glúteos',groups:'Quadríceps · Posterior · Glúteos · Panturrilha',duration:'70–80 min',ex:[
      ['Agachamento Livre com Barra',4,'8–12',150],['Leg Press 45°',4,'10–12',120],['Cadeira Extensora',3,'12–15',60],['Mesa Flexora (deitado)',3,'12–15',60],
      ['Levantamento Terra Romeno (Stiff)',4,'10–12',120],['Hip Thrust com Barra',4,'10–12',90],['Panturrilha em Pé na Máquina',4,'15–20',45]]},
    {name:'Ombros e Abdômen',groups:'Ombros · Trapézio · Core',duration:'55–65 min',ex:[
      ['Desenvolvimento com Halteres',4,'8–12',90],['Elevação Lateral com Halteres',4,'12–15',60],['Elevação Frontal com Halteres',3,'12–15',60],
      ['Crucifixo Inverso com Halteres',3,'12–15',60],['Encolhimento com Halteres',4,'12–15',60],['Prancha Frontal',3,'30–60',45],['Abdominal Infra (elevação de quadril)',3,'15–20',45]]},
    {name:'Full Body',groups:'Corpo inteiro',duration:'60–70 min',ex:[
      ['Agachamento Livre com Barra',3,'10',120],['Supino Reto com Barra',3,'10',90],['Puxada Frontal Pronada',3,'10',90],['Desenvolvimento com Barra (militar)',3,'10',90],
      ['Levantamento Terra Romeno (Stiff)',3,'10',90],['Rosca Direta com Barra',3,'12',60],['Tríceps Pulley (corda)',3,'12',60],['Abdominal na Máquina',3,'15',45]]},
  ]},
};
function sessionsFromTemplate(key,p){return sessionsFromRaw(WORKOUT_TEMPLATES[key],p)}
function sessionsFromRaw(t,p){if(!t)return[];
  return t.sessions.map(s=>({id:uid36('s'),name:s.name,groups:s.groups,duration:s.duration,notes:s.notes||'',cardio:s.cardio||'',exercises:s.ex.map(x=>{if(!Array.isArray(x)){const c=CATALOG.find(k=>k.name===x.c);if(!c)throw new Error('Exercício não encontrado no banco: '+x.c);const it=makeItem(c,p);Object.assign(it,{name:x.n,sets:x.sets,reps:x.reps,rir:x.rir,rest:x.rest,restSec:x.restSec,inc:x.inc,why:x.why});return it}const[n,sets,reps,rest]=x;{
    const c=CATALOG.find(x=>x.name===n);if(!c)throw new Error('Exercício não encontrado no banco: '+n);const it=makeItem(c,p);
    it.sets=sets;it.reps=reps;it.restSec=rest;it.rest=rest>=120?(rest/60)+' min':rest+' s';it.rir=it.kind==='time'||c.cat==='Core'?'':'RIR 2';return it}})}))}

"use strict";
