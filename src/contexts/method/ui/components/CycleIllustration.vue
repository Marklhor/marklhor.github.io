<script setup>
import { useWorkshop } from "../workshop/session";
const w = useWorkshop();
</script>
<template>
    <svg class="art" viewBox="0 0 500 420" :aria-label="w.d.title" role="img">
        <defs>
            <linearGradient id="top" x2="1" y2="1">
                <stop stop-color="#ffbf73" />
                <stop offset="1" stop-color="#f07818" />
            </linearGradient>
            <linearGradient id="steel" x2=".8" y2="1">
                <stop stop-color="#b3e4ff" />
                <stop offset="1" stop-color="#467faf" />
            </linearGradient>
            <pattern id="grid" width="32" height="16" patternUnits="userSpaceOnUse">
                <path
                    d="M0 8 16 0 32 8 16 16Z"
                    fill="none"
                    stroke="#6b9dc9"
                    stroke-opacity=".23"
                    stroke-width=".7"
                />
            </pattern>
            <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0 0 6 3 0 6" fill="none" stroke="#79caff" stroke-width="1.25" />
            </marker>
        </defs>
        <circle cx="250" cy="210" r="151" fill="none" stroke="#324960" stroke-width="12" opacity=".45" />
        <g fill="none" stroke="#79caff" stroke-width="2" marker-end="url(#arrow)">
            <path d="M312 72A151 151 0 0 1 394 165" />
            <path d="M394 255A151 151 0 0 1 312 348" />
            <path d="M188 348A151 151 0 0 1 106 255" />
            <path d="M106 165A151 151 0 0 1 188 72" />
        </g>
        <circle cx="250" cy="210" r="128" stroke="#6595b6" stroke-dasharray="3 8" fill="none" />
        <g class="orbit">
            <circle cx="250" cy="82" r="4" fill="#ff8f2f" />
            <circle cx="250" cy="338" r="4" fill="#8bd6ff" />
        </g>
        <path d="M107 239 248 170 393 239 250 312Z" fill="url(#grid)" />
        <g id="illustration">
            <g v-if="w.index === 0">
                <g stroke="#0f2437" stroke-width="1.5" stroke-linejoin="round">
                    <path fill="#416788" d="M158 231 250 278 342 231V247L250 295 158 247Z" />
                    <path fill="#254159" d="M158 231 250 278V295L158 247Z" />
                    <path fill="url(#steel)" d="M158 231 250 184 342 231 250 278Z" />
                    <path d="M173 231 250 192 327 231 250 270Z" fill="#273c52" />
                    <path fill="#396382" d="M301 219V125L316 132V226Z" />
                    <path fill="url(#steel)" d="M316 132 328 126V218L316 226Z" />
                    <path fill="#c1ebff" d="M301 125 312 119 328 126 316 132Z" />
                    <path d="M197 175 250 202V254L197 227Z" fill="#db6004" />
                    <path d="M250 202 303 175V227L250 254Z" fill="#ff8727" />
                    <path
                        fill="url(#top)"
                        fill-rule="evenodd"
                        d="M197 175 250 148 303 175 250 202Z M230 175a20 10 0 1 0 40 0a20 10 0 1 0 -40 0"
                    />
                    <ellipse cx="250" cy="175" rx="20" ry="10" fill="#7d3611" />
                    <path d="M231 178Q250 164 269 178Q250 191 231 178" fill="#bc530e" stroke="none" />
                    <path fill="url(#steel)" d="M236 122 298 92 328 107 264 139Z" />
                    <path fill="#6095bf" d="M264 139 328 107V126L264 157Z" />
                    <path fill="#294968" d="M236 122 264 139V157L236 141Z" />
                    <path fill="#65e4ff" d="M242 135 257 143V147L242 139Z" />
                </g>
                <path d="M240 143 260 153 300 180 249 202 197 175Z" fill="#93faff" opacity=".17" />
                <g class="pointer">
                    <path d="M197 175 250 202 303 175" fill="none" stroke="#bafcff" stroke-width="2.6" />
                </g>
                <g stroke="#ffac69" stroke-width="1.5" fill="none">
                    <path d="M187 174 170 165M187 226 170 217M177 169V221M172 172l10-6M172 224l10-6" />
                </g>
            </g>
            <g v-if="w.index === 1">
                <g transform="translate(0 3)">
                    <path d="M167 177L233 143 257 155 268 169 329 194V261L262 295 167 247Z" fill="#99501e" />
                    <path
                        d="M198 123H279L305 150V254H198Z"
                        fill="url(#steel)"
                        stroke="#bce9ff"
                        stroke-width="2"
                    />
                    <path d="M279 123V150H305" fill="#4172a1" />
                    <path d="M213 150H261M213 166H286M213 178H266" stroke="#23405e" stroke-width="6" />
                    <path
                        d="M165 191L230 201 334 183 313 267 249 285 185 265Z"
                        fill="url(#top)"
                        stroke="#ffb965"
                        stroke-width="2"
                    />
                    <path d="M165 191L230 201 249 285 185 265Z" fill="#ce5a11" />
                    <circle cx="277" cy="228" r="24" fill="#152936" />
                    <path d="M265 228L274 236 290 218" fill="none" stroke="#73e0b0" stroke-width="6" />
                </g>
            </g>
            <g v-if="w.index === 2">
                <g transform="translate(164 140)">
                    <rect x="-7" y="7" width="172" height="144" rx="14" fill="#326085" />
                    <rect width="172" height="144" rx="14" fill="#25394e" stroke="#8ac4ee" stroke-width="2" />
                    <path d="M0 39V13Q0 0 14 0H158Q172 0 172 14V39Z" fill="url(#top)" />
                    <path
                        d="M36 -12V14M136 -12V14"
                        stroke="#c6eaff"
                        stroke-width="11"
                        stroke-linecap="round"
                    />
                    <path
                        d="M35 39V144M69 39V144M103 39V144M137 39V144M0 73H172M0 107H172"
                        stroke="#506782"
                    />
                    <g stroke-width="14" stroke-linecap="round">
                        <path d="M14 56H55" stroke="#85d4ff" />
                        <path d="M47 90H91" stroke="#ff953e" />
                        <path d="M82 124H122" stroke="#73e0b0" />
                    </g>
                    <path d="M149 52V122" stroke="#ffad6e" stroke-dasharray="4 4" stroke-width="3" />
                </g>
            </g>
            <g v-if="w.index === 3">
                <g stroke-width="2">
                    <path d="M171 143H281V218H171Z" fill="#22364c" stroke="#89cfff" />
                    <path d="M171 143V160H281V143Z" fill="url(#steel)" />
                    <path d="M187 177H244M187 189H226" stroke="#87cfee" stroke-width="5" />
                    <path d="M204 207L204 248H257" fill="none" stroke="#ff974b" stroke-width="4" />
                    <path d="M239 238L254 248 239 258" stroke="#ff974b" fill="none" stroke-width="4" />
                    <path d="M263 230V268A35 14 0 0 0 333 268V230" fill="#cb5d0e" stroke="#ffad5c" />
                    <ellipse cx="298" cy="230" rx="35" ry="14" fill="url(#top)" stroke="#ffce96" />
                    <path d="M263 249A35 14 0 0 0 333 249" stroke="#ffad5c" fill="none" />
                    <circle cx="280" cy="186" r="26" fill="#152936" stroke="#73e0b0" />
                    <path d="M267 185L276 194 293 176" fill="none" stroke="#73e0b0" stroke-width="6" />
                </g>
            </g>
            <g v-if="w.index === 4">
                <g stroke="#142334" stroke-width="2" stroke-linejoin="round">
                    <path fill="#335473" d="M151 235 244 189 349 235V258L252 309 151 257Z" />
                    <path fill="url(#steel)" d="M151 235 245 184 349 235 252 288Z" />
                    <path fill="#17283c" d="M164 232 251 191 331 232 248 276Z" />
                    <path
                        fill="#497999"
                        d="M185 229V142L246 110 314 142V232L290 245 259 226V171L215 194V242Z"
                    />
                    <path fill="url(#steel)" d="M185 142 246 110 314 142 250 176Z" />
                    <path fill="#76bbe5" d="M185 142 250 176V214L215 196V242L185 229Z" />
                    <path fill="#2f587e" d="M250 176 314 142V232L290 245V188L250 210Z" />
                    <path fill="#ff862b" d="M195 168 233 187V198L195 179Z" />
                    <path fill="#8af2c9" d="M273 172 303 156V169L273 186Z" />
                    <path fill="#b85b1b" d="M232 230 259 215 287 230V256L259 271 232 256Z" />
                    <path fill="url(#top)" d="M232 230 259 215 287 230 259 245Z" />
                    <path fill="#f57b21" d="M259 245 287 230V256L259 271Z" />
                </g>
                <circle cx="298" cy="210" r="29" fill="#192935" stroke="#ffac59" stroke-width="3" />
                <g stroke="#fff" stroke-linecap="round" stroke-width="3">
                    <path d="M298 193V210L311 216" fill="none" />
                </g>
            </g>
            <g v-if="w.index === 5">
                <g stroke="#0a1828" stroke-linejoin="round" stroke-width="2">
                    <path fill="#6693b5" d="M215 246h50v24l28 8v9H186v-9l29-8Z" />
                    <rect x="163" y="130" width="154" height="122" rx="10" fill="url(#steel)" />
                    <rect x="171" y="138" width="138" height="98" rx="5" fill="#16293f" />
                    <path d="M178 157h124" stroke="#5487ad" />
                    <g fill="#ff994c" stroke="none">
                        <circle cx="184" cy="148" r="3" />
                        <circle cx="194" cy="148" r="3" />
                        <circle cx="204" cy="148" r="3" />
                    </g>
                    <g stroke="#78cfff" stroke-width="5" fill="none" stroke-linecap="round">
                        <path d="M211 178l-17 16 17 15M248 178l17 16-17 15" />
                        <path d="M237 173l-15 42" stroke="#ff973e" />
                    </g>
                    <rect x="275" y="173" width="61" height="113" rx="11" fill="url(#top)" />
                    <rect x="281" y="180" width="49" height="93" rx="6" fill="#16293f" />
                    <path d="M286 203h38M286 226h38M286 249h38" stroke="#6c94b2" stroke-width="6" />
                    <path d="M289 226h30" stroke="#ff923f" stroke-width="5" />
                    <circle cx="305" cy="279" r="3" fill="#0b2333" />
                </g>
            </g>
        </g>
        <rect x="202" y="302" width="96" height="26" rx="6" fill="#14202c" stroke="#47627b" />
        <text
            x="250"
            y="320"
            fill="#b4e6ff"
            text-anchor="middle"
            font-family="var(--font-code,monospace)"
            font-size="14"
        >
            {{ w.d.caption }}
        </text>
    </svg>
</template>
