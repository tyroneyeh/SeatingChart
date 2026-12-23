<template>
    <div class="d-print-none m-1 container-fluid">
        <!-- top area -->
        <nav class="navbar navbar-expand-lg bg-light">
            <div class="container-fluid">
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" aria-label="Toggle navigation" @click="toggleNavBarCtl">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <a class="navbar-brand d-inline-flex align-items-center gap-2" href="#" @click.prevent="goHome">
                    <h1 class="fs-5 fw-normal mb-0 d-inline">🏠 {{ $gettext('TY Seating Chart') }}</h1>
                    <span class="badge text-bg-primary fw-normal app-version-badge">v{{ appVersion }}</span>
                </a>
                <div class="collapse navbar-collapse" :class="{ show: toggleNavbar }">
                    <ul class="navbar-nav m-auto">
                        <li class="nav-item d-flex flex-wrap justify-content-center align-items-center" data-tour="grid-size">
                            <a class="nav-link text-center">{{ $gettext('Columns') }} <input type="number" class="w-50px" v-model="totalX" min="1" ref="totalxs" @change="store" @focus="$event.target.select()" /></a>
                            <a class="nav-link text-center">{{ $gettext('Rows') }} <input type="number" class="w-50px" v-model="totalY" min="1" ref="totalys" @change="store" @focus="$event.target.select()" /></a>
                            <a class="nav-link text-center">{{ $gettext('Seats') }} <input type="number" class="w-50px" min="1" ref="totalnums" @change="store" :value="totalX * totalY" :disabled="true" /></a>
                        </li>
                        <li class="nav-item dropdown position-relative text-center" data-tour="methods">
                            <button class="form-control-sm btn-outline-secondary dropdown-toggle" type="button" @click="toggleSubmenu = !toggleSubmenu" accesskey="m">{{ $gettext('Methods') }}</button>
                            <ul class="dropdown-menu show" v-if="toggleSubmenu">
                                <li><button class="dropdown-item" type="button" @click="editPaste(null, 'namelist', 1)">{{ $gettext('Paste') }}</button></li>
                                <li><button class="dropdown-item" type="button" @click="triggerUpload">{{ $gettext('Upload') }}</button></li>
                                <li v-if="storeData"><button class="dropdown-item" type="button" @click="download">{{ $gettext('Download') }}</button></li>
                                <li><button class="dropdown-item" type="button" @click="randomPos">{{ $gettext('Random') }}</button></li>
                                <li><button class="dropdown-item" type="button" @click="openGroupModal">{{ $gettext('Group') }}</button></li>
                                <li><button class="dropdown-item" type="button" @click="print">{{ $gettext('Print') }}</button></li>
                                <li><button class="dropdown-item" type="button" @click="shareData">{{ $gettext('Share') }}</button></li>
                                <li><hr class="dropdown-divider" /></li>
                                <li><button class="dropdown-item" type="button" :disabled="clearBtnCtl" @click="resetPos">{{ $gettext('Reset') }}</button></li>
                                <li><button class="dropdown-item" type="button" :disabled="!hasValidColors" @click="clearColors">{{ $gettext('Clear Colors') }}</button></li>
                                <li><button class="dropdown-item" type="button" :disabled="!photos?.length" @click="clearPhotos">{{ $gettext('Clear Photos') }}</button></li>
                                <li v-if="storeData"><button class="dropdown-item" type="button" @click="clearStore">{{ $gettext('Clear') }}</button></li>
                            </ul>
                        </li>
                        <input ref="uploadfile" id="uploadfile" type="file" @change="uploadfileChange($event)" class="visually-hidden" accept="application/json" />
                        <div class="text-center text-nowrap h-100">
                            <button class="form-control-sm" type="button" :title="$gettext('Undo') + ' (Ctrl+Z)'" :aria-label="$gettext('Undo')" @click="undo" :disabled="!canUndo">&#8630;</button>
                            <button class="form-control-sm" type="button" :title="$gettext('Redo') + ' (Ctrl+Y)'" :aria-label="$gettext('Redo')" @click="redo" :disabled="!canRedo">&#8631;</button>
                        </div>
                        <div ref="fontControlEl" class="position-relative text-center text-nowrap h-100" @mouseenter="keepFontRangeOpen" @mouseleave="startHideFontRange">
                            <select class="form-control-sm" v-model="fontPos" :title="$gettext('Font size')" :aria-label="$gettext('Font size')" @click="openFontRange" @change="openFontRange">
                                <option value="l">{{ $gettext('Left') }}</option>
                                <option value="c">{{ $gettext('Center') }}</option>
                                <option value="r">{{ $gettext('Right') }}</option>
                            </select>
                            <div v-if="showFontRange" class="dropdown-menu show font-size-popover p-2 shadow-sm">
                                <div class="d-flex align-items-center gap-2">
                                    <input
                                        type="range"
                                        class="form-range font-size-range"
                                        min="0.5"
                                        max="4"
                                        step="0.1"
                                        v-model.number="currentFontSize"
                                        @input="keepFontRangeOpen"
                                        @change="store()"
                                        :title="`${$gettext('Font size')}: ${currentFontSize.toFixed(1)}`"
                                        :aria-label="$gettext('Font size')"
                                    />
                                    <span class="small text-secondary font-size-value">{{ currentFontSize.toFixed(1) }}</span>
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-outline-secondary py-0 px-1"
                                        :title="$gettext('Reset Font Size')"
                                        :aria-label="$gettext('Reset Font Size')"
                                        :disabled="isDefaultFontSize"
                                        @click="resetFontSize"
                                    >
                                        &#8634;
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="text-center">
                            <button class="form-control-sm btn-outline-secondary dropdown-toggle" type="button" @click="toggleOptionmenu = !toggleOptionmenu" accesskey="o">{{ $gettext('Options') }}</button>
                            <div class="dropdown-menu form-switch show" @mouseleave="startHideOptionMenu" @mouseenter="keepMenuOptionOpen" v-if="toggleOptionmenu">
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showList" />&nbsp;{{ $gettext('Lists') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showTitle" />&nbsp;{{ $gettext('Title') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showDate" />&nbsp;{{ $gettext('Date') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showLeader" />&nbsp;{{ $gettext('Leaders') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showNote" />&nbsp;{{ $gettext('Note') }}</label>
                                <li><hr class="dropdown-divider" /></li>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showSeats" />&nbsp;{{ $gettext('Seats') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showNumber" :disabled="!showSeats" />&nbsp;{{ $gettext('Numbers') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showPlace" :disabled="!showSeats" />&nbsp;{{ $gettext('Place') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showName" :disabled="!showSeats" />&nbsp;{{ $gettext('Names') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showVertical" :disabled="!showSeats" />&nbsp;{{ $gettext('Vertical') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showDesk" :disabled="!showSeats" />&nbsp;{{ $gettext('Desk') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="deskPos" :disabled="!showSeats" />&nbsp;{{ $gettext('Reverse') }}</label>
                                <li><hr class="dropdown-divider" /></li>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="speechVoice" />&nbsp;{{ $gettext('Voice') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="showPhoto" :disabled="!photos?.length" />&nbsp;{{ $gettext('Photo') }}</label>
                                <label class="nav-link form-switch ms-5"><input type="checkbox" class="form-check-input" v-model="onlyPhoto" :disabled="!showPhoto" />&nbsp;{{ $gettext('Only Photo') }}</label>
                            </div>
                        </div>
                        <div class="text-center h-100">
                            <select class="form-control-sm" v-model="showFonts">
                                <option value="">{{ $gettext('Fonts') }}</option>
                                <option v-for="font in fonts" :key="font.family" :value="font.family">{{ font.name }}</option>
                            </select>
                        </div>
                        <button class="form-control-sm h-100 text-nowrap" @click="binGo" :disabled="bingoButtonCtl" accesskey="b">{{ $gettext('Bingo') }}</button>
                    </ul>
                </div>
            </div>
        </nav>
        <div class="d-flex justify-content-center">
            <div class="overflow-x-auto position-relative">
                <a class="px-2 mx-1 cursor-pointer" v-for="i in 48" :key="i" :class="{ border: i == 1, 'border border-primary': colorIndex == i }" :style="{ backgroundColor: i == 1 ? '' : `hsl(${(i - 2) * (360 / 48)}, 70%, 85%)` }" @click="colorIndex = i"><span class="visually-hidden"></span></a>
            </div>
        </div>
    </div>

    <div class="container-fluid row mx-auto" :style="{ 'font-size': fontSizeR + 'em' }">
        <div class="col-sm-3"></div>
        <div class="text-nowrap text-center col-sm-6" v-show="showTitle" data-tour="class-title">
            <input
                ref="tabletitle"
                v-model="titleInput"
                list="class-list"
                class="form-select text-center namearea title-input"
                :placeholder="currentClass || $gettext('Seating charts')"
                @focus="onTitleFocus"
                @blur="onTitleBlur"
                @change="onTitleChange"
                @keydown.enter="$event.target.blur()"
            />
            <datalist id="class-list">
                <option v-for="cls in classList" :key="cls" :value="cls"></option>
            </datalist>
        </div>
        <div class="col-sm-6" v-show="!showTitle"></div>
        <div class="text-nowrap text-end col-sm-3" v-show="showDate">
            <span class="namearea with-pencil" @click="startEdit($event.target)" @blur="endEdit($event)" ref="updateLabel">{{ $gettext('Date') }}:</span>
            <span class="ps-2 with-pencil" @click="startEdit($event.target)" @blur="endEdit($event, 'today')" ref="today">{{ initialToday }}</span>
        </div>
    </div>

    <div id="print-area" class="container-fluid row mx-auto">
        <div class="col-lg-2 col-md-2 col-sm-2 pt-1 table-responsive overflow-x-hidden resize-y" v-show="showList" data-tour="namelist">
            <!-- left area -->
            <table class="table table-bordered table-striped small namelist">
                <thead>
                    <tr class="border-secondary small">
                        <th class="ps-3 py-1 no-border-right min-w-25">
                            <input class="form-check-input d-print-none" type="checkbox" ref="nameBtnCtl" @change="nameBtnCtlChange($event)" />
                        </th>
                        <th class="text-nowrap py-1 no-border-left w-75 namearea with-pencil" :style="{ 'font-size': fontSizeL + 'em' }" @click="startEdit($event.target)" @blur="endEdit($event)" ref="studentListLabel">
                            {{ $gettext('Lists') }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="seat-container" v-for="n in totalNamelist" :key="'student-' + n" @mouseover="tipPhoto(n)" @mouseout="photo = null" :class="{ 'border-secondary': n % 5 == 0, dragging: draggingPos == `student-${n}` }" :style="{ 'font-size': fontSizeL + 'em' }" draggable="true" @dragstart="dragStart($event, 'student', n)" @dragover.prevent @drop="drop($event, n)">
                        <td class="p-1" :class="{ 'border-start': n % 5 == 0 }" v-show="showNumber" :colspan="!showName ? 2 : 0">
                            <label class="d-flex w-100">
                                <input class="form-check-input d-print-none" type="checkbox" @click="doSpeak(n)" @focus="showPos(n, 1)" @keydown="editKeydown($event, 'nameBgCtl', n)" :ref="(el) => { if (el) nameBgCtl[n - 1] = el; else if (nameBgCtl.length > totalNamelist) nameBgCtl.length = totalNamelist; }" v-model="nameBgCtlChecked" :value="namelist[n - 1]?.innerText && n" />
                                <span class="d-none d-print-block px-1 mobile-no-print">{{ nameBgCtl[n - 1]?.checked ? '✓' : '☐' }}</span>
                                <span class="d-flex justify-content-end min-w-20px">{{ n }}</span>
                            </label>
                        </td>
                        <td class="py-1 namearea text-truncate with-pencil" v-show="showName" :class="{ 'border-end': n % 5 == 0 }" :colspan="!showNumber ? 2 : 0" @focus="showPos(n, 1)" @paste.stop="editPaste($event, 'namelist', n)" @keydown="editKeydown($event, 'namelist', n)" @click="startEdit($event.target); toggleColor($event)" @blur="endEdit($event)" :ref="(el) => { if (el) namelist[n - 1] = el; else if (namelist.length > totalNamelist) namelist.length = totalNamelist; }" @mouseover="setTitle($event)"></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="bg-white seats px-0" :class="{ 'col-lg-8 col-md-7 col-sm-7': showList && (showLeader || showNote), 'col-lg-10 col-md-10 col-sm-10': showList && !(showLeader || showNote), 'col-lg-10 col-md-9 col-sm-9': !showList && (showLeader || showNote), 'col-lg-12 col-md-12 col-sm-12': !showList && !(showLeader || showNote), 'pos-container': deskPos }" :style="{ 'font-size': fontSizeC + 'em' }" v-show="showSeats" data-tour="seats">
            <!-- center area -->
            <div class="row g-1" v-for="y in totalY" :key="'row' + y + 'x' + totalX">
                <div class="col py-1" v-for="x in totalX" :key="'seat' + y + '-' + x">
                    <div class="p-0 seat-row seat-container h-100 d-flex flex-column" :class="{ 'bg-info': highlightedPos && posdata[indexPos(x, y)]?.innerText == highlightedPos, dragging: draggingPos == `seat-${indexPos(x, y)}` }" :style="{ 'background-color': backgroundColor(colors[indexPos(x, y)]) }" @click="toggleColor($event, indexPos(x, y))" draggable="true" @dragstart="dragStart($event, 'seat', indexPos(x, y))" @dragover.prevent @drop="drop($event, indexPos(x, y))">
                        <div class="border-bottom text-center bg-light bg-opacity-25 possize">
                            <span class="with-pencil" :class="{ 'w-100': !showPhoto || onlyPhoto }" v-show="showNumber" @paste.stop="editPaste($event, 'posdata', indexPos(x, y))" @keydown="editKeydown($event, 'posdata', indexPos(x, y))" @click.stop="startEdit($event.target)" @blur="endEdit($event, 'posdata', $event.target.innerText, indexPos(x, y))" :ref="(el) => { if (el) posdata[indexPos(x, y)] = el; }"></span>
                            <span class="namearea" v-if="showName && showPhoto && !onlyPhoto">{{ posname[indexPos(x, y)]?.innerText }}</span>
                        </div>
                        <div class="fs-6 text-light text-end" v-show="showPlace">{{ `${x}-${totalY - y + 1}` }}</div>
                        <div class="text-center mx-auto namearea align-items-center justify-content-center with-pencil" :class="{ 'd-none': !showName || showPhoto, 'mb-2': showVertical, 'mb-3': !showVertical, 'vertical-text': showVertical, 'pt-1': !showPlace, 'pb-3': showPlace }" @click.stop="startEdit($event.target); toggleColor($event, indexPos(x, y))" @blur="endEdit($event, 'posname', $event.target.innerText, indexPos(x, y))" :ref="(el) => { if (el) posname[indexPos(x, y)] = el; }">&nbsp;</div>
                        <div class="text-center mx-auto namearea align-items-center justify-content-center" v-if="showPhoto">
                            <img draggable="false" class="w-100" :src="photos[posdata[indexPos(x, y)]?.innerText]" alt="" />
                        </div>
                    </div>
                </div>
            </div>
            <div class="row mx-auto m-2 resize-x" v-show="showDesk" :style="{ 'font-size': fontSizeR + 'em' }">
                <div class="mx-auto text-center desk namearea with-pencil" @click="startEdit($event.target)" @blur="endEdit($event)" ref="deskname">{{ $gettext('Desk') }}</div>
            </div>
        </div>

        <div class="pt-1" :class="{ 'col-lg-2 col-md-3 col-sm-3': (showList && showSeats) || (showSeats && showLeader), 'col-lg-10 col-md-10 col-sm-10': showList && !showSeats }">
            <!-- right area -->
            <table class="table table-bordered table-striped" :style="{ 'font-size': fontSizeR + 'em' }" v-show="showLeader">
                <colgroup>
                    <col class="col-w-30" />
                </colgroup>
                <thead>
                    <tr>
                        <th scope="row" colspan="2" class="text-justify-last bg-light namearea with-pencil" @click="startEdit($event.target)" @blur="endEdit($event)" ref="teacherLabel">{{ $gettext('Teacher') }}</th>
                    </tr>
                    <tr>
                        <td colspan="2" class="text-center ps-0 pe-0 text-nowrap namearea with-pencil h-2em" @click="startEdit($event.target)" @blur="endEdit($event)" ref="teacher"></td>
                    </tr>
                </thead>
                <tbody v-for="(n, index) in totalLeader" :key="'leader-' + index">
                    <tr class="leader-row" @drop="drop($event, index)">
                        <th scope="row" class="text-end text-nowrap text-justify-last namearea with-pencil h-2em" colspan="2" @click="startEdit($event.target)" @blur="endEdit($event)" @keydown="editKeydown($event, 'leadernames', n)" @paste.stop="editPaste($event, 'leadernames', n)" :ref="(el) => { if (el) leadernames[index] = el; }">{{ index === 0 ? $gettext('President') : index === 1 ? $gettext('Vice president') : '' }}</th>
                    </tr>
                    <tr class="seat-container leader-row h-2em" :class="{ dragging: draggingPos == `leader-${index}` }" @mouseover="showPos(leaders[n - 1]?.innerText, 1)" @mouseout="showPos(leaders[n - 1]?.innerText, 0)" draggable="true" @dragstart="dragStart($event, 'leader', index)" @dragover.prevent @drop="drop($event, index)">
                        <td class="with-pencil" :class="{ 'text-end no-border-right': showName, 'text-center': !showName }" @click="startEdit($event.target)" :colspan="!showName ? 2 : 0" v-show="showNumber" @keydown="editKeydown($event, 'leaders', n)" @blur="endEdit($event, 'leaders', $event.target.innerText, n)" @paste.stop="editPaste($event, 'leaders', n)" :ref="(el) => { if (el) leaders[index] = el; }"></td>
                        <td class="text-nowrap namearea no-border-left with-pencil" :class="{ 'text-center': !showNumber }" :colspan="!showNumber ? 2 : 0" v-show="showName" @click="startEdit($event.target)" :ref="(el) => { if (el) leadersname[index] = el; }"></td>
                    </tr>
                </tbody>
            </table>
            <div class="card" v-show="showNote">
                <div class="card-header namearea with-pencil" :style="{ 'font-size': fontSizeR + 'em' }" @click="startEdit($event.target)" @blur="endEdit($event)" ref="noteLabel">{{ $gettext('Note') }}</div>
                <div class="card-body namearea with-pencil min-h-2em" :style="{ 'font-size': fontSizeR + 'em' }" @click="startEdit($event.target)" @blur="endEdit($event)" ref="note"></div>
            </div>
        </div>
    </div>

    <div v-if="photo" @click="photo = null" class="floating-img card p-0 m-0">
        <span class="close">✕</span>
        <div class="fs-6 text-end pe-2">&nbsp;<span v-show="showPlace">{{ seatsPos }}</span></div>
        <img :src="photo" alt="" />
        <p class="text-center namearea"><span v-show="showNumber">{{ photoNo }}&nbsp;</span><span v-show="showName">{{ photoName }}</span></p>
    </div>

    <div v-if="!photo && doBingo" @click="doBingo = false" class="floating-img card p-3 m-2 border-primary" :class="{ 'bg-info': !bingoButtonCtl }">
        <span class="close">✕</span>
        <div class="fs-6 text-end pe-2">&nbsp;<span v-show="showPlace">{{ seatsPos }}</span></div>
        <p class="text-center namearea text-nowrap" :style="{ 'font-size': fontSizeC + 'em' }"><span v-show="showNumber">{{ photoNo }}&nbsp;</span><span v-show="showName">{{ photoName }}</span></p>
    </div>

    <div v-if="shareText" @click="shareText = null" class="floating-qrcode card p-0 m-0">
        <span class="close">✕</span>
        <qrcode-vue class="responsive-qr" render-as="svg" :value="shareText" :size="400" level="H"></qrcode-vue>
    </div>

    <div v-if="showGroupModal" class="tour-layer d-print-none" role="dialog" aria-modal="true" @keydown.esc="closeGroupModal">
        <div class="tour-backdrop" @click="closeGroupModal"></div>
        <div class="group-modal-card card shadow-lg border-0">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="card-title mb-0 fw-bold text-primary">{{ $gettext('Group Seating') }}</h6>
                    <button type="button" class="btn-close tour-close" :aria-label="$gettext('Cancel')" @click="closeGroupModal"></button>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold mb-1">{{ $gettext('Group Size') }}</label>
                    <div class="d-flex align-items-center gap-1 flex-wrap">
                        <button
                            v-for="n in [2, 3, 4, 5, 6]"
                            :key="n"
                            type="button"
                            class="btn btn-sm"
                            :class="groupSize === n ? 'btn-primary' : 'btn-outline-secondary'"
                            @click="groupSize = n"
                        >
                            {{ n }}
                        </button>
                        <input
                            type="number"
                            class="form-control form-control-sm w-50px ms-1"
                            v-model.number="groupSize"
                            min="2"
                            max="24"
                        />
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold mb-1">{{ $gettext('Group Mode') }}</label>
                    <div class="btn-group btn-group-sm w-100" role="group">
                        <button type="button" class="btn" :class="groupMode === 'block' ? 'btn-primary' : 'btn-outline-secondary'" @click="groupMode = 'block'">{{ $gettext('Block') }}</button>
                        <button type="button" class="btn" :class="groupMode === 'row' ? 'btn-primary' : 'btn-outline-secondary'" @click="groupMode = 'row'">{{ $gettext('By Row') }}</button>
                        <button type="button" class="btn" :class="groupMode === 'col' ? 'btn-primary' : 'btn-outline-secondary'" @click="groupMode = 'col'">{{ $gettext('By Column') }}</button>
                    </div>
                </div>
                <div class="form-check form-switch mb-2">
                    <input class="form-check-input" type="checkbox" id="group-skip-empty" v-model="groupSkipEmpty" />
                    <label class="form-check-label small" for="group-skip-empty">{{ $gettext('Skip Empty Seats') }}</label>
                </div>
                <div class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" id="group-merge-single" v-model="groupMergeSingle" />
                    <label class="form-check-label small" for="group-merge-single">{{ $gettext('Merge single remainder') }}</label>
                </div>
                <div class="d-flex justify-content-end gap-2">
                    <button type="button" class="btn btn-sm btn-outline-secondary" @click="closeGroupModal">{{ $gettext('Cancel') }}</button>
                    <button type="button" class="btn btn-sm btn-primary" @click="applyGrouping">{{ $gettext('Apply') }}</button>
                </div>
            </div>
        </div>
    </div>

    <div v-if="tourActive" class="tour-layer d-print-none" role="dialog" aria-modal="true" @click.self="endTour">
        <div v-if="!tourHasTarget" class="tour-backdrop" @click="endTour"></div>
        <div v-if="tourHasTarget" class="tour-spotlight" :style="tourSpotlightStyle"></div>
        <div class="tour-popover card shadow-lg border-0" :style="tourTooltipStyle">
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h6 class="card-title mb-0 fw-bold text-primary">{{ $gettext(currentTourStep.title) }}</h6>
                    <button type="button" class="btn-close tour-close" :aria-label="$gettext('Skip')" @click="endTour"></button>
                </div>
                <p class="card-text small text-body-secondary mb-3">{{ $gettext(currentTourStep.body) }}</p>
                <div class="d-flex justify-content-between align-items-center gap-2">
                    <span class="small text-muted">{{ tourStepIndex + 1 }} / {{ tourSteps.length }}</span>
                    <div class="d-flex gap-1">
                        <button type="button" class="btn btn-sm btn-link text-secondary text-decoration-none px-2" @click="endTour">{{ $gettext('Skip') }}</button>
                        <button v-if="tourStepIndex > 0" type="button" class="btn btn-sm btn-outline-secondary" @click="prevTourStep">{{ $gettext('Previous') }}</button>
                        <button type="button" class="btn btn-sm btn-primary" @click="nextTourStep">
                            {{ tourStepIndex < tourSteps.length - 1 ? $gettext('Next') : $gettext('Finish') }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <footer class="d-print-none d-flex flex-wrap justify-content-end align-items-center gap-2 px-2 py-1 small text-secondary">
        <button type="button" class="btn btn-link btn-sm p-0 link-secondary text-decoration-none" @click="startTour">{{ $gettext('Guide') }}</button>
        <span aria-hidden="true">&middot;</span>
        <a href="./terms" target="_blank" rel="noopener noreferrer" class="link-secondary text-decoration-none">{{ $gettext('Terms of Service') }}</a>
        <span aria-hidden="true">&middot;</span>
        <a href="./privacy" target="_blank" rel="noopener noreferrer" class="link-secondary text-decoration-none">{{ $gettext('Privacy Policy') }}</a>
        <span aria-hidden="true">&middot;</span>
        <a href="https://github.com/tyroneyeh/SeatingChart/" target="_blank" rel="noopener noreferrer" :title="appBuildDateTooltip" class="link-secondary text-decoration-none d-inline-flex align-items-center gap-1">
            <span>&copy; {{ currentYear }} {{ $gettext('TY Seating Chart') }}</span>
            <span v-if="appBuildRelativeTime" class="d-inline-flex align-items-center overflow-hidden rounded github-build-badge">
                <span class="text-bg-dark px-2 py-1 d-inline-flex align-items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                    </svg>
                    <span>GitHub</span>
                </span>
                <span class="text-bg-success px-2 py-1">{{ appBuildRelativeTime }}</span>
            </span>
            <span v-if="!hideJsdelivrBadge" class="d-inline-flex overflow-hidden rounded">
                <img @error="hideJsdelivrBadge = true" src="https://data.jsdelivr.com/v1/package/gh/tyroneyeh/SeatingChart/badge?style=rounded" alt="JSDelivr CDN" referrerpolicy="no-referrer" height="20" class="jsdelivr-badge" />
            </span>
        </a>
    </footer>
</template>

<script>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted, watch } from 'vue';
import { fonts } from './data/fonts';
import { gzipBase64UrlBC, ungzipBase64UrlBC } from './utils/compression';
import { IDBHelper } from './utils/idb';
import { currentLanguage, translate } from './utils/i18n';

const loadedFonts = new Set();
const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '';
const appBuildDate = typeof __APP_BUILD_DATE__ !== 'undefined' ? __APP_BUILD_DATE__ : '';

function goHome() {
    const currentOrigin = location.origin;
    const currentPathname = location.pathname;
    location.href = `${currentOrigin}${currentPathname}`;
}

function setFonts(newVal) {
    const f = fonts.find((e) => e.family == newVal);
    if (f) {
        if (!loadedFonts.has(f.family) && 'FontFace' in globalThis) {
            const fontFace = new FontFace(f.family, `url("${f.file}") format("truetype")`, {
                weight: 'normal',
                style: 'normal'
            });
            fontFace
                .load()
                .then((loaded) => {
                    document.fonts.add(loaded);
                    loadedFonts.add(f.family);
                })
                .catch((err) => {
                    console.error('Failed to load font:', f.family, err);
                });
        }
        document.documentElement.style.setProperty('--custom-font', `"${f.family}"`);
        localStorage.setItem('showFonts', newVal);
    } else {
        document.documentElement.style.removeProperty('--custom-font');
        localStorage.removeItem('showFonts');
    }
    return newVal;
}

function splitTextWithSpecialCaseSimple(text) {
    if (!text) return [];

    const isChinese = (ch) => /[\u4e00-\u9fa5]/.test(ch);
    const textRe = isChinese(text[0]) ? /[ 　\n\t,，、]+/ : /\n/;
    const textSegments = text.includes('\n')
        ? text.split('\n').filter((segment) => segment.length > 0)
        : text.split(textRe).filter((segment) => segment.length > 0);
    const cleanedSegments = [];

    for (const segment of textSegments) {
        if (segment.length > 0) {
            cleanedSegments.push(segment);
        }
    }
    let i = 0;
    const result = [];
    while (i < cleanedSegments.length) {
        if (i + 1 < cleanedSegments.length && cleanedSegments[i].length == 1 && cleanedSegments[i + 1].length == 1) {
            result.push(`${cleanedSegments[i]} ${cleanedSegments[i + 1]}`);
            i += 2;
        } else {
            result.push(cleanedSegments[i]);
            i++;
        }
    }

    return result.filter((segment) => segment.replace(/\s/g, '').length >= 2);
}

function swapElements(arr, idx1, idx2) {
    const val1 = parseInt(arr[idx1]?.innerText || '');
    const val2 = parseInt(arr[idx2]?.innerText || '');

    if (arr[idx1]) arr[idx1].innerText = val2 || '';
    if (arr[idx2]) arr[idx2].innerText = val1 || '';
}

function setElementValue(arr, idx, value) {
    if (arr[idx]) arr[idx].innerText = value || '';
}

function setTitle(event) {
    event.currentTarget.title = event.currentTarget.innerText;
}

export default {
    name: 'App',
    setup() {
        const CLASS_LIST_KEY = 'classList';
        const CURRENT_CLASS_KEY = 'currentClass';
        const DATA_PREFIX = 'data:';
        const defaultClassName = translate('Seating charts');

        let oldValue = null;
        let hideOptionTimer = null;
        let jsondata = null;
        let dkeys = null;
        let startEditing = false;
        let dropData = null;
        let pasteDataLength = 0;

        function getClassDataKey(className) {
            return `${DATA_PREFIX}${className}`;
        }

        function readClassList() {
            try {
                const raw = localStorage.getItem(CLASS_LIST_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                if (Array.isArray(parsed)) {
                    return parsed.filter((name) => typeof name === 'string' && name.trim().length > 0);
                }
            } catch {
                // ignore malformed storage
            }
            return [];
        }

        function saveClassList(list) {
            const unique = [...new Set(list.filter((name) => typeof name === 'string' && name.trim().length > 0))];
            refs.classList.value = unique;
            localStorage.setItem(CLASS_LIST_KEY, JSON.stringify(unique));
        }

        function setCurrentClassState(name, persistCurrent = true) {
            const safeName = (name && String(name).trim()) || defaultClassName;
            refs.currentClass.value = safeName;
            refs.titleInput.value = safeName;
            if (persistCurrent) {
                localStorage.setItem(CURRENT_CLASS_KEY, safeName);
            }
            document.title = safeName + ' - ' + translate('TY Seating Chart');
        }

        async function migrateLegacyStorage() {
            const legacyRaw = localStorage.getItem('data');
            const existingList = readClassList();
            if (legacyRaw && !existingList.length) {
                let legacyTitle = defaultClassName;
                try {
                    const parsed = JSON.parse(legacyRaw);
                    if (parsed?.tabletitle && String(parsed.tabletitle).trim()) {
                        legacyTitle = String(parsed.tabletitle).trim();
                    }
                } catch {
                    // keep default
                }
                localStorage.setItem(getClassDataKey(legacyTitle), legacyRaw);
                saveClassList([legacyTitle]);
                localStorage.setItem(CURRENT_CLASS_KEY, legacyTitle);
                localStorage.removeItem('data');
                await IDBHelper.migrateLegacyPhotos('photo', legacyTitle);
            } else {
                refs.classList.value = existingList;
                const fallbackClass = localStorage.getItem(CURRENT_CLASS_KEY) || existingList[0] || defaultClassName;
                await IDBHelper.migrateLegacyPhotos('photo', fallbackClass);
            }
        }

        function parseRawData(raw) {
            jsondata = raw || null;
            dkeys = null;
            if (jsondata) {
                try {
                    const data = JSON.parse(jsondata);
                    if (data.colors && data.posdata && data.colors.length != data.posdata.length) {
                        const oldLen = data.colors.length;
                        data.colors.length = data.posdata.length;
                        data.colors.fill(0, oldLen);
                    }
                    dkeys = Object.entries(data);
                    return data;
                } catch (e) {
                    console.error(e);
                }
            }
            return null;
        }

        async function loadData(targetClassName = null) {
            if (!targetClassName) {
                const params = new URLSearchParams(location.hash.substring(1));
                if (params.has('data')) {
                    try {
                        const raw = await ungzipBase64UrlBC(params.get('data'));
                        const parsed = parseRawData(raw);
                        const sharedTitle = (parsed?.tabletitle && String(parsed.tabletitle).trim()) || defaultClassName;
                        setCurrentClassState(sharedTitle, false);
                        return;
                    } catch (e) {
                        console.log(e);
                    }
                }
            }

            const savedList = readClassList();
            refs.classList.value = savedList;
            const resolvedClass =
                targetClassName ||
                localStorage.getItem(CURRENT_CLASS_KEY) ||
                savedList[0] ||
                defaultClassName;
            setCurrentClassState(resolvedClass, savedList.includes(resolvedClass));
            parseRawData(localStorage.getItem(getClassDataKey(resolvedClass)));
        }

        async function resetClassFields() {
            storeRefs.totalX.value = 6;
            storeRefs.totalY.value = 8;
            storeRefs.totalNamelist.value = 48;
            storeRefs.totalLeader.value = 8;
            storeRefs.fontSizeL.value = 1;
            storeRefs.fontSizeC.value = 1.8;
            storeRefs.fontSizeR.value = 1.2;
            storeRefs.colors.value = [];
            refs.nameBgCtlChecked.value = [];
            refs.highlightedPos.value = null;
            refs.photo.value = null;
            refs.doBingo.value = false;
            refs.shareText.value = null;
            refs.photos.length = 0;

            await nextTick();

            storeRefs.namelist.forEach((el) => el && (el.innerText = ''));
            storeRefs.posdata.forEach((el) => el && (el.innerText = ''));
            refs.posname.forEach((el) => el && (el.innerText = ''));
            storeRefs.leadernames.forEach((el) => el && (el.innerText = ''));
            storeRefs.leaders.forEach((el) => el && (el.innerText = ''));
            refs.leadersname.forEach((el) => el && (el.innerText = ''));
            if (storeRefs.teacher.value) storeRefs.teacher.value.innerText = '';
            if (storeRefs.note.value) storeRefs.note.value.innerText = '';
            if (storeRefs.today.value) storeRefs.today.value.innerText = new Date().toLocaleDateString();
            if (storeRefs.deskname.value) storeRefs.deskname.value.innerText = translate('Desk');
            if (storeRefs.updateLabel.value) storeRefs.updateLabel.value.innerText = `${translate('Date')}:`;
            if (storeRefs.teacherLabel.value) storeRefs.teacherLabel.value.innerText = translate('Teacher');
            if (storeRefs.studentListLabel.value) storeRefs.studentListLabel.value.innerText = translate('Lists');
            if (storeRefs.noteLabel.value) storeRefs.noteLabel.value.innerText = translate('Note');
            if (storeRefs.leadernames[0]) storeRefs.leadernames[0].innerText = translate('President');
            if (storeRefs.leadernames[1]) storeRefs.leadernames[1].innerText = translate('Vice president');
            if (refs.nameBtnCtl.value) refs.nameBtnCtl.value.checked = false;
        }

        async function loadClassPhotos(className) {
            refs.photos.length = 0;
            const photosData = await IDBHelper.getByClass('photo', className);
            if (!photosData?.length) {
                refs.showPhoto.value = false;
                return;
            }
            refs.showPhoto.value = localStorage.getItem('showPhoto') != null;
            for (const [key, value] of photosData) {
                refs.photos[key] = value;
            }
        }

        async function applyLoadedData() {
            refs.storeData.value = dkeys ? 1 : 0;

            if (storeRefs.leadernames) {
                if (storeRefs.leadernames[0] && !storeRefs.leadernames[0].innerText.length) {
                    storeRefs.leadernames[0].innerText = translate('President');
                }
                if (storeRefs.leadernames[1] && !storeRefs.leadernames[1].innerText.length) {
                    storeRefs.leadernames[1].innerText = translate('Vice president');
                }
            }

            const typeMap = {
                totalNamelist: Number,
                totalX: Number,
                totalY: Number,
                totalLeader: Number,
                fontSizeR: parseFloat,
                fontSizeC: parseFloat,
                fontSizeL: parseFloat
            };
            for (const [key, value] of dkeys || []) {
                if (key == 'tabletitle') {
                    const titleVal = (value && String(value).trim()) || refs.currentClass.value;
                    refs.currentClass.value = titleVal;
                    refs.titleInput.value = titleVal;
                    document.title = titleVal + ' - ' + translate('TY Seating Chart');
                } else if (key == 'today') {
                    storeRefs.today.value.innerText = value;
                } else if (key in typeMap) {
                    storeRefs[key].value = typeMap[key](value);
                } else if (key == 'colors') {
                    storeRefs[key].value = value;
                }
            }

            await nextTick();

            dkeys?.forEach((i) => {
                if (i[0] === 'tabletitle') return;
                if (Array.isArray(i[1]) && i[1][0] != null) {
                    if (i[0] == 'colors') {
                        storeRefs[i[0]].value = i[1];
                    } else {
                        i[1].forEach((_, j) => {
                            if (storeRefs[i[0]] && undefined != storeRefs[i[0]][j]?.innerText) {
                                storeRefs[i[0]][j].innerText = i[1][j] ?? '';
                            }
                        });
                    }
                } else if (undefined != storeRefs[i[0]]?.value?.innerText) {
                    storeRefs[i[0]].value.innerText = i[1] ?? '';
                } else if (undefined != storeRefs[i[0]]?.value) {
                    storeRefs[i[0]].value = i[1];
                }
            });

            await nextTick();
            updateDisplay();

            if (storeRefs.today.value && storeRefs.today.value.innerText == '') {
                storeRefs.today.value.innerText = new Date().toLocaleDateString();
            }

            if (refs.nameBtnCtl.value) {
                const filledCount = storeRefs.namelist.filter((el) => el.innerText.trim() != '').length;
                refs.nameBtnCtl.value.checked = Boolean(filledCount > 0 && refs.nameBgCtlChecked.value.length == filledCount);
            }

            await loadClassPhotos(refs.currentClass.value);
        }

        async function switchClass(className) {
            const target = className?.trim();
            if (!target) return;
            await resetClassFields();
            await loadData(target);
            setCurrentClassState(target, true);
            await applyLoadedData();
            resetHistory();
        }

        async function addClassWithName(newName) {
            const trimmed = newName?.trim();
            if (!trimmed) return;
            if (refs.storeData.value && !refs.classList.value.includes(refs.currentClass.value)) {
                saveClassList([...refs.classList.value, refs.currentClass.value]);
            }
            saveClassList([...refs.classList.value, trimmed]);
            setCurrentClassState(trimmed, true);
            await resetClassFields();
            jsondata = null;
            dkeys = null;
            store();
            updateDisplay();
            resetHistory();
        }

        async function renameClassTo(newName) {
            const trimmed = newName?.trim();
            const oldName = refs.currentClass.value;
            if (!trimmed || trimmed === oldName) {
                refs.titleInput.value = oldName;
                return;
            }

            const oldKey = getClassDataKey(oldName);
            const oldRaw = localStorage.getItem(oldKey);
            if (oldRaw) {
                try {
                    const parsed = JSON.parse(oldRaw);
                    parsed.tabletitle = trimmed;
                    const updatedRaw = JSON.stringify(parsed);
                    localStorage.setItem(getClassDataKey(trimmed), updatedRaw);
                    jsondata = updatedRaw;
                } catch {
                    localStorage.setItem(getClassDataKey(trimmed), oldRaw);
                }
                localStorage.removeItem(oldKey);
            }

            await IDBHelper.renameClass('photo', oldName, trimmed);

            const nextList = refs.classList.value.includes(oldName)
                ? refs.classList.value.map((name) => (name === oldName ? trimmed : name))
                : [...refs.classList.value, trimmed];
            saveClassList(nextList);
            setCurrentClassState(trimmed, true);
            store();
            resetHistory();
        }

        function onTitleFocus() {
            startEditing = true;
            if (refs.classList.value.length > 1) {
                refs.titleInput.value = '';
            } else {
                nextTick(() => storeRefs.tabletitle.value?.select());
            }
        }

        async function onTitleChange() {
            const nextName = refs.titleInput.value.trim();
            if (!nextName) {
                refs.titleInput.value = refs.currentClass.value;
                return;
            }
            if (nextName === refs.currentClass.value) return;

            if (refs.classList.value.includes(nextName)) {
                await switchClass(nextName);
            } else if (!refs.storeData.value && !refs.classList.value.length) {
                await renameClassTo(nextName);
            } else if (confirm(translate('Create a new class? (OK: add new class, Cancel: rename current class)'))) {
                await addClassWithName(nextName);
            } else {
                await renameClassTo(nextName);
            }
            storeRefs.tabletitle.value?.blur();
        }

        function onTitleBlur() {
            startEditing = false;
            if (!refs.titleInput.value.trim()) {
                refs.titleInput.value = refs.currentClass.value;
            }
        }

        function toggleNavBarCtl() {
            refs.toggleNavbar.value = !refs.toggleNavbar.value;
            refs.toggleNavbar.value ? localStorage.setItem('toggleNavbar', 1) : localStorage.removeItem('toggleNavbar');
        }

        function triggerUpload() {
            refs.uploadfile.value?.click();
        }

        function getNameByNumber(num) {
            const nameListEntry = storeRefs.namelist?.[num - 1];
            return nameListEntry ? nameListEntry.innerText : '';
        }

        function setNameText(targetArr, index, num) {
            const name = getNameByNumber(num);
            if (targetArr[index]) {
                targetArr[index].innerText = name;
            }
        }

        function updateDisplay(o, num, pos) {
            if (storeRefs.totalX.value > 1 && storeRefs.totalY.value > 1) {
                refs.totalnums.value = storeRefs.totalX.value * storeRefs.totalY.value;
            }

            refs.clearBtnCtl.value = storeRefs.posdata.every((i) => i.innerText.trim() == '');

            if (o == 'posdata' && num) {
                setNameText(refs.posname, pos, num);
                if (!refs.nameBgCtlChecked.value.includes(num)) refs.nameBgCtlChecked.value.push(num);
            } else if (o == 'leaders' && num) {
                setNameText(refs.leadersname, pos - 1, num);
            } else if (!o) {
                storeRefs.posdata.forEach((item, j) => {
                    if (refs.posname[j]) refs.posname[j].innerText = '';
                    const sNum = parseInt(item.innerText.trim());
                    if (!isNaN(sNum)) {
                        setNameText(refs.posname, j, sNum);
                        if (!refs.nameBgCtlChecked.value.includes(sNum)) refs.nameBgCtlChecked.value.push(sNum);
                    }
                });

                storeRefs.leaders.forEach((item, j) => {
                    const sNum = parseInt(item.innerText.trim());
                    if (!isNaN(sNum)) {
                        setNameText(refs.leadersname, j, sNum);
                    }
                });
            }
        }

        function store(o) {
            const datakeys = Object.keys(storeRefs);

            if (!storeRefs.namelist.filter((i) => i.innerText.trim().length).length && storeRefs.totalX.value > 1 && storeRefs.totalY.value > 1) {
                storeRefs.totalNamelist.value = storeRefs.totalX.value * storeRefs.totalY.value;
            }

            if (o !== 'today' && storeRefs.today.value) {
                storeRefs.today.value.innerText = new Date().toLocaleDateString();
            }

            const dataToSave = {};

            datakeys.forEach((key) => {
                const refVal = storeRefs[key];

                if (key == 'tabletitle') {
                    dataToSave[key] = refs.currentClass.value;
                    document.title = refs.currentClass.value + ' - ' + translate('TY Seating Chart');
                } else if (Array.isArray(refVal)) {
                    dataToSave[key] = refVal.map((item) => item && item.innerText);
                } else if (refVal.value && undefined != refVal.value?.innerText) {
                    dataToSave[key] = refVal.value.innerText;
                } else if (refVal.value) {
                    dataToSave[key] = refVal.value;
                }
            });

            jsondata = JSON.stringify(dataToSave);
            localStorage.setItem(getClassDataKey(refs.currentClass.value), jsondata);
            localStorage.setItem(CURRENT_CLASS_KEY, refs.currentClass.value);
            if (!refs.classList.value.includes(refs.currentClass.value)) {
                saveClassList([...refs.classList.value, refs.currentClass.value]);
            }
            refs.storeData.value = 1;
            pushHistory(jsondata);
        }

        function endEdit(e, o, num, pos) {
            startEditing = false;
            if (o == 'posdata') {
                const excludePos = storeRefs.posdata.map((el) => el?.innerText ?? '');
                excludePos[pos] = '';
                const alreadyInPos = excludePos.findIndex((el) => el == num);
                const oldPosValue = excludePos[pos];
                if (alreadyInPos > -1) {
                    storeRefs.posdata[alreadyInPos].innerText = oldPosValue;
                    refs.posname[alreadyInPos].innerText = '';
                }
            }
            updateDisplay(o, num, pos);

            e?.target?.removeAttribute('contenteditable');
            refs.editingEl.value = null;
            if (e?.target?.innerText !== oldValue) {
                store(o);
            }
            oldValue = null;
        }

        function startEdit(el) {
            startEditing = true;
            refs.editingEl.value?.removeAttribute('contenteditable');
            if (!el) return;
            el.setAttribute('contenteditable', 'true');
            refs.editingEl.value = el;
            nextTick(() => el.focus());

            oldValue = el.innerText;

            const text = el.innerText.trim();
            if (text.length) {
                speakText(text.replaceAll(/\s/g, ','));
            }
        }

        function focusAtEnd(el) {
            if (!el) return;
            el.focus();
            const range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
            const sel = globalThis.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }

        async function editKeydown(e, o, n) {
            const key = e.key;

            if (o == 'namelist') {
                if (n == storeRefs.totalNamelist.value && (key == 'Enter' || key == 'ArrowDown')) {
                    e.preventDefault();
                    storeRefs.totalNamelist.value++;
                    await nextTick();
                    startEdit(storeRefs.namelist[storeRefs.totalNamelist.value - 1]);
                } else if (n == storeRefs.totalNamelist.value && key == 'Backspace') {
                    if (storeRefs.namelist[storeRefs.totalNamelist.value - 1].innerText.trim().length) return;
                    e.preventDefault();
                    storeRefs.totalNamelist.value > 1 && storeRefs.totalNamelist.value--;
                    startEdit(storeRefs.namelist[storeRefs.totalNamelist.value - 1]);
                    focusAtEnd(storeRefs.namelist[storeRefs.totalNamelist.value - 1]);
                } else if (key == 'ArrowUp') {
                    e.preventDefault();
                    startEdit(storeRefs.namelist[n - 2]);
                } else if (key == 'ArrowDown' || key == 'Enter') {
                    e.preventDefault();
                    startEdit(storeRefs.namelist[n]);
                }
            } else if (o == 'leadernames') {
                if (n == storeRefs.totalLeader.value && (key == 'Enter' || key == 'ArrowDown')) {
                    e.preventDefault();
                    storeRefs.totalLeader.value++;
                    await nextTick();
                    startEdit(storeRefs.leadernames[storeRefs.totalLeader.value - 1]);
                } else if (n == storeRefs.totalLeader.value && key == 'Backspace') {
                    if (storeRefs.leadernames[storeRefs.totalLeader.value - 1].innerText.trim().length) return;
                    e.preventDefault();
                    storeRefs.totalLeader.value > 1 && storeRefs.totalLeader.value--;
                    startEdit(storeRefs.leadernames[storeRefs.totalLeader.value - 1]);
                    focusAtEnd(storeRefs.leadernames[storeRefs.totalLeader.value - 1]);
                } else if (key == 'ArrowUp') {
                    e.preventDefault();
                    startEdit(storeRefs.leadernames[n - 2]);
                    focusAtEnd(storeRefs.leadernames[n - 2]);
                } else if (key == 'ArrowDown' || key == 'Enter') {
                    e.preventDefault();
                    startEdit(storeRefs.leadernames[n]);
                    focusAtEnd(storeRefs.leadernames[n]);
                }
            } else if (o == 'posdata') {
                if (key == 'ArrowUp') {
                    e.preventDefault();
                    startEdit(storeRefs.posdata[n - storeRefs.totalX.value]);
                    focusAtEnd(storeRefs.posdata[n - storeRefs.totalX.value]);
                } else if (key == 'ArrowDown') {
                    e.preventDefault();
                    startEdit(storeRefs.posdata[n + storeRefs.totalX.value]);
                    focusAtEnd(storeRefs.posdata[n + storeRefs.totalX.value]);
                } else if (key == 'ArrowLeft' || key == 'Backspace') {
                    const hasText = storeRefs.posdata[n].innerText.trim().length;
                    if (hasText && key == 'Backspace') return;
                    if (!hasText) refs.posname[n].innerText = '';
                    e.preventDefault();
                    startEdit(storeRefs.posdata[n - 1]);
                    focusAtEnd(storeRefs.posdata[n - 1]);
                } else if (key == 'ArrowRight' || key == 'Enter') {
                    e.preventDefault();
                    startEdit(storeRefs.posdata[n + 1]);
                    focusAtEnd(storeRefs.posdata[n + 1]);
                }
            } else if (o == 'leaders') {
                if (key == 'ArrowUp' || key == 'Backspace') {
                    const hasText = storeRefs.leaders[n - 1].innerText.trim().length;
                    if (hasText && key == 'Backspace') return;
                    if (!hasText) refs.leadersname[n - 1].innerText = '';
                    e.preventDefault();
                    startEdit(storeRefs.leaders[n - 2]);
                    focusAtEnd(storeRefs.leaders[n - 2]);
                } else if (key == 'ArrowDown' || key == 'Enter') {
                    e.preventDefault();
                    startEdit(storeRefs.leaders[n]);
                }
            } else if (o == 'nameBgCtl') {
                if (key == 'ArrowUp') {
                    e.preventDefault();
                    refs.nameBgCtl[n - 2]?.focus();
                } else if (key == 'ArrowDown') {
                    e.preventDefault();
                    refs.nameBgCtl[n]?.focus();
                } else if (key == 'Enter') {
                    e.preventDefault();
                    const currentIndex = refs.nameBgCtlChecked.value.indexOf(n);
                    if (currentIndex === -1) {
                        refs.nameBgCtlChecked.value.push(n);
                    } else {
                        refs.nameBgCtlChecked.value.splice(currentIndex, 1);
                    }
                }
            }
        }

        function convertPhotoToIndexedDB(photoItem, n) {
            let j = 0;
            for (const item of photoItem) {
                if (refs.nameBgCtl.length < n + j || n + j == 0 || isNaN(n)) return;
                const file = item.getAsFile ? item.getAsFile() : item;
                const reader = new FileReader();
                reader.onload = (event) => {
                    const img = new Image();
                    img.src = event.target.result;
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const targetHeight = (img.height * 200) / img.width;
                        canvas.width = 200;
                        canvas.height = targetHeight;
                        const ctx = canvas.getContext('2d');
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        const num = n + j;
                        const dataUrl = canvas.toDataURL('image/png');
                        IDBHelper.putForClass('photo', refs.currentClass.value, num, dataUrl);
                        refs.photos[num] = dataUrl;
                        j++;
                    };
                };
                reader.readAsDataURL(file);
            }
        }

        async function editPaste(e, o, n) {
            const clipboardText = e?.clipboardData?.getData('text')?.trim() || '';
            const photoItem = e?.clipboardData?.items
                ? Array.from(e.clipboardData.items).filter((i) => i.type.includes('image'))
                : null;

            let text = clipboardText || dropData?.trim() || '';
            dropData = null;

            if (!text && (!photoItem || !photoItem.length)) {
                try {
                    text = (await navigator.clipboard.readText())?.trim() || '';
                } catch {
                    text = '';
                }
            }

            const pasteData = splitTextWithSpecialCaseSimple(text);
            if (!['namelist', 'leadernames'].includes(o) || (!pasteData?.length && !photoItem?.length)) return;

            if (pasteData.length) e?.preventDefault();

            if (!pasteData.length && 'namelist' == o && photoItem?.length) {
                await convertPhotoToIndexedDB(photoItem, n);
                return;
            }

            const list = storeRefs[o];
            const startIndex = n - 1;

            pasteDataLength = pasteData.length;

            storeRefs.totalNamelist.value = Math.max(pasteData.length + startIndex, storeRefs.totalNamelist.value || 0);
            await nextTick();
            pasteData.forEach((segment, j) => {
                const item = list[startIndex + j];
                if (item) {
                    item.innerText = segment.replace(/(['"])(.*?)\1/g, '$2').replaceAll(',', '').trim();
                }
            });

            randomPos();
        }

        async function clearStore() {
            if (!confirm(translate('Are you sure you want to clear all entered data?'))) return;
            refs.toggleSubmenu.value = false;
            const target = refs.currentClass.value;
            localStorage.removeItem(getClassDataKey(target));
            await IDBHelper.clearClass('photo', target);
            const remaining = refs.classList.value.filter((c) => c !== target);
            saveClassList(remaining);
            if (remaining.length > 0) {
                await switchClass(remaining[0]);
            } else {
                localStorage.removeItem(CLASS_LIST_KEY);
                localStorage.removeItem(CURRENT_CLASS_KEY);
                setCurrentClassState(defaultClassName, false);
                await resetClassFields();
                jsondata = null;
                dkeys = null;
                refs.storeData.value = 0;
                resetHistory(null);
            }
        }

        async function clearPhotos() {
            if (!confirm(translate('Are you sure you want to clear all photos?'))) return;
            refs.toggleSubmenu.value = false;
            localStorage.removeItem('showPhoto');
            await IDBHelper.clearClass('photo', refs.currentClass.value);
            refs.photos.length = 0;
            refs.photo.value = null;
            refs.showPhoto.value = false;
        }

        function clearColors() {
            refs.toggleSubmenu.value = false;
            storeRefs.colors.value.fill(0);
            store();
        }

        async function download() {
            refs.toggleSubmenu.value = false;
            if (!jsondata) return;
            const dataObj = JSON.parse(jsondata);
            dataObj.photo = await IDBHelper.getByClass('photo', refs.currentClass.value);
            const data = JSON.stringify(dataObj);

            if (data) {
                const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const dlAnchorElem = document.createElement('a');
                dlAnchorElem.href = url;
                dlAnchorElem.download =
                    (refs.currentClass.value.trim() || translate('Seating charts')) +
                    `_${storeRefs.today.value.innerText}.json`;
                document.body.appendChild(dlAnchorElem);
                dlAnchorElem.click();
                dlAnchorElem.remove();
                URL.revokeObjectURL(url);
            }
        }

        function randomPos() {
            refs.toggleSubmenu.value = false;
            let rNum, i, studentNums;
            for (i = storeRefs.totalNamelist.value; i > 0; i--) {
                if (storeRefs.namelist[i - 1]?.innerText.trim().length) break;
            }

            const checkedNames = refs.nameBgCtl.filter((c) => c.value != '');
            studentNums = checkedNames.length
                ? checkedNames.map((c) => +c.value)
                : Array.from({ length: i }, (_, index) => index + 1);

            const alreadyInPos = new Set(storeRefs.posdata.filter((el) => el.innerText != '').map((el) => +el.innerText));

            if (refs.nameBgCtlChecked.value.length != storeRefs.namelist.filter((c) => c.innerText != '').length) {
                studentNums = studentNums.filter((num) => !alreadyInPos.has(num));
            } else if (alreadyInPos.size == studentNums.length && !resetPos()) return;

            const posdatas = storeRefs.posdata.slice().reverse();
            for (const element of posdatas) {
                if (!element.innerText.trim().length) {
                    rNum = Math.floor(Math.random() * studentNums.length);
                    if (storeRefs.namelist[studentNums[rNum] - 1]?.innerText.trim().length) {
                        element.innerText = studentNums[rNum];
                    } else {
                        continue;
                    }

                    studentNums.splice(rNum, 1);
                    if (!studentNums.length) break;
                }
            }

            updateDisplay();
            store();
        }

        function resetPos() {
            refs.toggleSubmenu.value = false;
            storeRefs.posdata.forEach((i) => (i.innerText = ''));
            refs.posname.forEach((i) => (i.innerText = ''));
            refs.nameBgCtlChecked.value = [];
            store();
            return 1;
        }

        async function shareData() {
            refs.toggleSubmenu.value = false;
            if (jsondata) {
                const { photo, ...data } = JSON.parse(jsondata);
                const zipData = await gzipBase64UrlBC(data);
                const url = new URL(location.href);
                url.hash = `data=${zipData}`;
                if (navigator.share) {
                    try {
                        await navigator.share({
                            title: translate('TY Seating Chart'),
                            text: refs.currentClass.value.trim() || translate('Seating charts'),
                            url: url.toString()
                        });
                    } catch {
                        // user cancelled share
                    }
                } else {
                    refs.shareText.value = url.toString();
                    await navigator.clipboard.writeText(url.toString());
                }
            }
        }

        function uploadfileChange(e) {
            refs.toggleSubmenu.value = false;
            const fileInput = e.target.files?.[0];
            if (!fileInput) return;
            const reader = new FileReader();
            reader.readAsText(fileInput, 'UTF-8');
            reader.onload = async (event) => {
                if (!event.target?.result) return;
                const data = JSON.parse(event.target.result);
                const targetClass =
                    (data.tabletitle && String(data.tabletitle).trim()) || refs.currentClass.value || defaultClassName;
                if (data.photo) {
                    await IDBHelper.clearClass('photo', targetClass);
                    for (const photos of data.photo) {
                        if (Array.isArray(photos) && photos.length === 2) {
                            await IDBHelper.putForClass('photo', targetClass, parseInt(photos[0], 10), photos[1]);
                        } else if (photos && typeof photos === 'object') {
                            for (const [key, value] of Object.entries(photos)) {
                                await IDBHelper.putForClass('photo', targetClass, parseInt(key, 10), value);
                            }
                        }
                    }
                    delete data.photo;
                }
                data.tabletitle = targetClass;
                localStorage.setItem(getClassDataKey(targetClass), JSON.stringify(data));
                if (!refs.classList.value.includes(targetClass)) {
                    saveClassList([...refs.classList.value, targetClass]);
                }
                await switchClass(targetClass);
            };
            e.target.value = '';
        }

        function speakText(text) {
            if (!refs.speechVoice.value) return;
            if (!text || !('speechSynthesis' in globalThis) || speechSynthesis.speaking) {
                return;
            }
            speechSynthesis.speak(new SpeechSynthesisUtterance(text));
        }

        function doSpeak(n) {
            if (!refs.speechVoice.value) return;
            const name = storeRefs.namelist[n - 1]?.innerText.trim();
            if (name) {
                const numberText = currentLanguage.value.includes('en')
                    ? `${translate('Number')} ${n}`
                    : `${n}${translate('Number')}`;
                speakText(`${numberText}, ${name}`);
            }
        }

        function showPos(n, show) {
            n && (refs.highlightedPos.value = show ? n : null);
        }

        function dragStart(e, type, index) {
            e.dataTransfer.setData('text/plain', JSON.stringify({ type, index }));
            e.target.classList?.add('dragging', `${type}-row`);
            refs.draggingPos.value = `${type}-${index}`;
        }

        async function drop(e, targetIndex) {
            e.preventDefault();
            e.stopPropagation();

            if (!e.dataTransfer) return;

            let data = e.dataTransfer.getData('text/plain');
            if (
                !(globalThis.getSelection().rangeCount && !globalThis.getSelection().getRangeAt(0).collapsed) &&
                data.split('').filter((c) => /[,\s]/.test(c)).length > 1
            ) {
                dropData = data;
                await editPaste(null, 'namelist', 1);
                storeRefs.totalNamelist.value = pasteDataLength;
                return;
            }

            let isNamelistRow = e.currentTarget.closest?.('table')?.classList.contains('namelist');
            const isLeaderRow = e.currentTarget.classList?.contains('leader-row');
            const isSeatRow = e.currentTarget.classList?.contains('seat-row');

            if (e.currentTarget == document.body) isNamelistRow = true;

            if (e.dataTransfer.files.length && !isLeaderRow) {
                if (typeof targetIndex != 'number') targetIndex = 1;
                return convertPhotoToIndexedDB(
                    e.dataTransfer.files,
                    isSeatRow ? parseInt(storeRefs.posdata[targetIndex].innerText) : targetIndex
                );
            }

            try {
                data = JSON.parse(data);
            } catch (err) {
                console.log(err);
                return;
            }

            let isVaild = false;
            const sourceIndex = parseInt(data.index);

            const actions = [
                {
                    condition: () => data.type == 'student' && isSeatRow,
                    action: () => {
                        if (sourceIndex < 1 || sourceIndex > storeRefs.totalNamelist.value) return;
                        const targetElement = storeRefs.posdata.find((el) => el.innerText.trim() == sourceIndex);
                        const oldValueText = storeRefs.posdata[targetIndex].innerText;
                        if (targetElement) {
                            storeRefs.posdata[targetIndex].innerText = targetElement.innerText;
                            targetElement.innerText = oldValueText;
                        }
                        setElementValue(storeRefs.posdata, targetIndex, sourceIndex);
                        isVaild = true;
                    }
                },
                {
                    condition: () => data.type == 'seat' && isSeatRow,
                    action: () => {
                        if (sourceIndex == targetIndex) return;
                        swapElements(storeRefs.posdata, sourceIndex, targetIndex);
                        isVaild = true;
                    }
                },
                {
                    condition: () => data.type == 'seat' && isLeaderRow,
                    action: () => {
                        const sourceNum = parseInt(storeRefs.posdata[sourceIndex]?.innerText || '');
                        setElementValue(storeRefs.leaders, targetIndex, sourceNum);
                        isVaild = true;
                    }
                },
                {
                    condition: () => data.type == 'seat' && isNamelistRow,
                    action: () => {
                        const sourceNum = parseInt(storeRefs.posdata[sourceIndex]?.innerText || '');
                        refs.nameBgCtlChecked.value = refs.nameBgCtlChecked.value.filter((num) => num != sourceNum);
                        setElementValue(storeRefs.posdata, sourceIndex, '');
                        isVaild = true;
                    }
                },
                {
                    condition: () => data.type == 'leader' && isLeaderRow,
                    action: () => {
                        if (sourceIndex == targetIndex) return;
                        swapElements(storeRefs.leaders, sourceIndex, targetIndex);
                        if (!storeRefs.leaders[sourceIndex]?.innerText.trim().length) {
                            setElementValue(refs.leadersname, sourceIndex, '');
                        }
                        isVaild = true;
                    }
                },
                {
                    condition: () => data.type == 'student' && isLeaderRow,
                    action: () => {
                        if (sourceIndex < 1 || sourceIndex > storeRefs.totalNamelist.value) return;
                        setElementValue(storeRefs.leaders, targetIndex, sourceIndex);
                        isVaild = true;
                    }
                }
            ];

            for (const { condition, action } of actions) {
                if (condition()) {
                    action();
                    break;
                }
            }

            refs.draggingPos.value = null;

            if (!isVaild) return;
            store();
            updateDisplay();
        }

        const backgroundColor = (index) => {
            if (index > 0) {
                return `hsl(${index * (360 / 48)}, 70%, 85%)`;
            }
            return '';
        };

        const toggleColor = (event, index) => {
            const el = event.currentTarget;

            if (index != undefined) {
                storeRefs.colors.value[index] = refs.colorIndex.value - 1;
                store();
                return;
            }
            if (refs.colorIndex.value > 1) {
                el.style.backgroundColor = backgroundColor(refs.colorIndex.value - 1);
                return;
            }
            el.style.backgroundColor = '';
        };

        const fontSizeMap = {
            r: 'fontSizeR',
            c: 'fontSizeC',
            l: 'fontSizeL'
        };
        const defaultFontSizeMap = {
            r: 1.2,
            c: 1.8,
            l: 1
        };

        const showFontRange = ref(false);
        const fontControlEl = ref(null);
        let hideFontRangeTimer = null;

        function keepFontRangeOpen() {
            if (hideFontRangeTimer) {
                clearTimeout(hideFontRangeTimer);
                hideFontRangeTimer = null;
            }
        }

        function openFontRange() {
            keepFontRangeOpen();
            showFontRange.value = true;
        }

        function startHideFontRange() {
            keepFontRangeOpen();
            hideFontRangeTimer = setTimeout(() => {
                showFontRange.value = false;
                hideFontRangeTimer = null;
            }, 800);
        }

        function handleFontRangeOutsideClick(event) {
            if (!showFontRange.value) return;
            if (fontControlEl.value && !fontControlEl.value.contains(event.target)) {
                keepFontRangeOpen();
                showFontRange.value = false;
            }
        }

        const currentFontSize = computed({
            get() {
                const key = fontSizeMap[refs.fontPos.value];
                return key ? Number(storeRefs[key].value) || 1 : 1;
            },
            set(val) {
                const key = fontSizeMap[refs.fontPos.value];
                const num = Math.round(Number(val) * 10) / 10;
                if (key && !Number.isNaN(num) && num >= 0.5) {
                    storeRefs[key].value = num;
                }
            }
        });

        const isDefaultFontSize = computed(() => {
            const def = defaultFontSizeMap[refs.fontPos.value];
            return def === undefined || currentFontSize.value === def;
        });

        function resetFontSize() {
            const key = fontSizeMap[refs.fontPos.value];
            const def = defaultFontSizeMap[refs.fontPos.value];
            if (key && def !== undefined && storeRefs[key].value !== def) {
                storeRefs[key].value = def;
                store();
            }
            keepFontRangeOpen();
        }

        const hasValidColors = computed(() => {
            if (!storeRefs.colors.value) return false;
            return storeRefs.colors.value.some((item) => item != 0);
        });

        function nameBtnCtlChange(e) {
            refs.nameBgCtlChecked.value = e.target.checked
                ? refs.nameBgCtl.filter((c) => c.value != '').map((c) => +c.value)
                : [];
        }

        let bingoAudioCtx = null;

        function getBingoAudioContext() {
            const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
            if (!AudioCtx) return null;
            if (!bingoAudioCtx) {
                bingoAudioCtx = new AudioCtx();
            }
            if (bingoAudioCtx.state === 'suspended') {
                bingoAudioCtx.resume().catch(() => {});
            }
            return bingoAudioCtx;
        }

        function playBingoTick(progress) {
            if (!refs.speechVoice.value) return;
            const ctx = getBingoAudioContext();
            if (!ctx) return;
            try {
                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                const freq = 520 + Math.min(1, Math.max(0, progress)) * 240;
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.04);
                gain.gain.setValueAtTime(0.14, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.05);
            } catch {
                // ignore audio errors
            }
        }

        function playBingoWin() {
            if (!refs.speechVoice.value) return;
            const ctx = getBingoAudioContext();
            if (!ctx) return;
            try {
                const now = ctx.currentTime;
                const notes = [523.25, 659.25, 783.99, 1046.5];
                notes.forEach((freq, idx) => {
                    const start = now + idx * 0.08;
                    const dur = idx === notes.length - 1 ? 0.36 : 0.14;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, start);
                    gain.gain.setValueAtTime(0.001, start);
                    gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
                    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(start);
                    osc.stop(start + dur + 0.02);
                });
            } catch {
                // ignore audio errors
            }
        }

        function binGo() {
            refs.bingoButtonCtl.value = true;
            refs.doBingo.value = true;
            let arr = storeRefs.posdata.map((i) => Number(i.innerText)).filter(Boolean);

            if (refs.nameBgCtlChecked.value.length < 1) {
                refs.nameBtnCtl.value.checked = true;
                refs.nameBgCtlChecked.value = arr;
            } else {
                arr = arr.filter((i) => refs.nameBgCtlChecked.value.includes(i));
            }

            if (arr.length === 0) {
                refs.bingoButtonCtl.value = false;
                refs.doBingo.value = false;
                return;
            }

            if (refs.speechVoice.value) {
                getBingoAudioContext();
            }

            const finalIndex = Math.floor(Math.random() * arr.length);
            const targetNumber = arr[finalIndex];

            if (arr.length === 1) {
                showPos(targetNumber, 1);
                tipPhoto(targetNumber);
                playBingoWin();
                refs.nameBgCtlChecked.value = refs.nameBgCtlChecked.value.filter((n) => n != targetNumber);
                refs.bingoButtonCtl.value = false;
                setTimeout(() => doSpeak(targetNumber), 280);
                return;
            }

            const laps = Math.max(1, Math.ceil(20 / arr.length));
            const totalSteps = laps * arr.length + finalIndex;

            const getDelay = (step) => {
                const t = step / totalSteps;
                const fastDelay = 45;
                const startDelay = 120;
                const stopDelay = 380;

                if (t < 0.2) {
                    const p = t / 0.2;
                    return startDelay - (startDelay - fastDelay) * p;
                }
                if (t < 0.55) {
                    return fastDelay;
                }
                const p = (t - 0.55) / 0.45;
                return fastDelay + (stopDelay - fastDelay) * (p ** 3);
            };

            function roll(step) {
                const currentNum = arr[step % arr.length];
                showPos(currentNum, 1);
                tipPhoto(currentNum);

                if (step < totalSteps) {
                    playBingoTick(step / totalSteps);
                    setTimeout(() => roll(step + 1), getDelay(step));
                } else {
                    playBingoWin();
                    refs.nameBgCtlChecked.value = refs.nameBgCtlChecked.value.filter((n) => n != targetNumber);
                    refs.bingoButtonCtl.value = false;
                    setTimeout(() => doSpeak(targetNumber), 280);
                }
            }

            roll(0);
        }

        async function tipPhoto(n) {
            if (!n) return;

            refs.photo.value = await IDBHelper.getForClass('photo', refs.currentClass.value, n);

            const numPos = storeRefs.posdata.findIndex((i) => i.innerText == n);
            const row = (numPos % storeRefs.totalX.value) + 1;
            const column = storeRefs.totalY.value - Math.floor(numPos / storeRefs.totalX.value);
            refs.seatsPos.value = `${row}-${column}`;
            refs.photoNo.value = n;
            refs.photoName.value = storeRefs.namelist[n - 1]?.innerText || '';
        }

        function indexPos(x, y) {
            return (y - 1) * storeRefs.totalX.value + (x - 1);
        }

        function print() {
            refs.toggleSubmenu.value = false;
            handleBeforePrint();
            window.print();
        }

        function startHideOptionMenu() {
            hideOptionTimer = setTimeout(() => {
                refs.toggleOptionmenu.value = false;
            }, 1000);
        }

        function keepMenuOptionOpen() {
            if (hideOptionTimer) {
                clearTimeout(hideOptionTimer);
                hideOptionTimer = null;
            }
        }

        const storeRefs = {
            tabletitle: ref(null),
            today: ref(new Date().toLocaleDateString()),
            totalX: ref(6),
            totalY: ref(8),
            totalNamelist: ref(48),
            totalLeader: ref(8),
            namelist: reactive([]),
            posdata: reactive([]),
            teacher: ref(null),
            leadernames: reactive([]),
            leaders: reactive([]),
            deskname: ref(translate('Desk')),
            updateLabel: ref(translate('Update')),
            teacherLabel: ref(translate('Teacher')),
            studentListLabel: ref(translate('Lists')),
            noteLabel: ref(translate('Note')),
            note: ref(''),
            fontSizeL: ref(1),
            fontSizeC: ref(1.8),
            fontSizeR: ref(1.2),
            colors: ref([])
        };

        const refs = {
            uploadfile: ref(null),
            classList: ref([]),
            currentClass: ref(defaultClassName),
            titleInput: ref(defaultClassName),
            toggleNavbar: ref(localStorage.getItem('toggleNavbar') == 1),
            toggleSubmenu: ref(false),
            toggleOptionmenu: ref(false),
            totalnums: ref(48),
            storeData: ref(0),
            posname: reactive([]),
            posindex: ref(0),
            leadersname: reactive([]),
            clearBtnCtl: ref(0),
            isDataChanged: ref(0),
            nameBgCtlChecked: ref([]),
            nameBgCtl: reactive([]),
            highlightedPos: ref(null),
            draggingPos: ref(null),
            colorIndex: ref(-1),
            currentTarget: ref(null),
            currentIndex: ref(0),
            showList: ref(localStorage.getItem('showList') == null),
            showTitle: ref(localStorage.getItem('showTitle') == null),
            showSeats: ref(localStorage.getItem('showSeats') == null),
            showNumber: ref(localStorage.getItem('showNumber') == null),
            showPlace: ref(localStorage.getItem('showPlace') == null),
            showName: ref(localStorage.getItem('showName') == null),
            showLeader: ref(localStorage.getItem('showLeader') == null),
            showNote: ref(localStorage.getItem('showNote') == null),
            showVertical: ref(localStorage.getItem('showVertical') == null),
            showFonts: ref(setFonts(localStorage.getItem('showFonts')) || ''),
            speechVoice: ref(localStorage.getItem('speechVoice') == null || ''),
            showDate: ref(localStorage.getItem('showDate') == null),
            showDesk: ref(localStorage.getItem('showDesk') == null),
            showPhoto: ref(localStorage.getItem('showPhoto') != null),
            onlyPhoto: ref(localStorage.getItem('onlyPhoto') != null),
            deskPos: ref(localStorage.getItem('deskPos') != null),
            fontPos: ref('c'),
            nameBtnCtl: ref(false),
            editingEl: ref(null),
            bingoButtonCtl: ref(false),
            photo: ref(null),
            seatsPos: ref(''),
            photoNo: ref(''),
            photoName: ref(''),
            doBingo: ref(false),
            storeSelected: ref(''),
            shareText: ref(null),
            fonts: reactive(fonts),
            photos: reactive([])
        };

        watch(refs.showList, (newVal) => {
            newVal ? localStorage.removeItem('showList') : localStorage.setItem('showList', 0);
        });
        watch(refs.showTitle, (newVal) => {
            newVal ? localStorage.removeItem('showTitle') : localStorage.setItem('showTitle', 0);
        });
        watch(refs.showSeats, (newVal) => {
            newVal ? localStorage.removeItem('showSeats') : localStorage.setItem('showSeats', 0);
        });
        watch(refs.showNumber, (newVal) => {
            newVal ? localStorage.removeItem('showNumber') : localStorage.setItem('showNumber', 0);
        });
        watch(refs.showPlace, (newVal) => {
            newVal ? localStorage.removeItem('showPlace') : localStorage.setItem('showPlace', 0);
        });
        watch(refs.showName, (newVal) => {
            newVal ? localStorage.removeItem('showName') : localStorage.setItem('showName', 0);
        });
        watch(refs.showLeader, (newVal) => {
            newVal ? localStorage.removeItem('showLeader') : localStorage.setItem('showLeader', 0);
        });
        watch(refs.showNote, (newVal) => {
            newVal ? localStorage.removeItem('showNote') : localStorage.setItem('showNote', 0);
        });
        watch(refs.showVertical, (newVal) => {
            newVal ? localStorage.removeItem('showVertical') : localStorage.setItem('showVertical', 0);
        });
        watch(refs.showFonts, (newVal) => {
            setFonts(newVal);
        });
        watch(refs.speechVoice, (newVal) => {
            newVal ? localStorage.removeItem('speechVoice') : localStorage.setItem('speechVoice', 0);
        });
        watch(refs.showDate, (newVal) => {
            newVal ? localStorage.removeItem('showDate') : localStorage.setItem('showDate', 0);
        });
        watch(refs.showDesk, (newVal) => {
            newVal ? localStorage.removeItem('showDesk') : localStorage.setItem('showDesk', 0);
        });
        watch(refs.showPhoto, async (newVal) => {
            newVal ? localStorage.setItem('showPhoto', 1) : localStorage.removeItem('showPhoto');
            if (newVal && !refs.photos.length) {
                const photos = await IDBHelper.getByClass('photo', refs.currentClass.value);
                for (const [key, value] of photos) {
                    refs.photos[key] = value;
                }
            }
        });
        watch(refs.onlyPhoto, (newVal) => {
            newVal ? localStorage.setItem('onlyPhoto', 1) : localStorage.removeItem('onlyPhoto');
        });
        watch(refs.deskPos, (newVal) => {
            newVal ? localStorage.setItem('deskPos', 1) : localStorage.removeItem('deskPos');
        });
        watch([storeRefs.totalX, storeRefs.totalY], () => {
            const newSize = storeRefs.totalX.value * storeRefs.totalY.value;
            storeRefs.posdata.length = newSize;
            refs.posname.length = newSize;
        });

        const handleBodyDragOver = (e) => e.preventDefault();
        const handleBodyDrop = (e) => drop(e);
        const handleGlobalPaste = (e) => !startEditing && editPaste(e, 'namelist', 1);
        const handleBeforePrint = () => {
            refs.toggleSubmenu.value = false;
            const el = document.getElementById('print-area');
            if (!el) return;

            el.style.zoom = '';
            el.getBoundingClientRect();

            const A4_PRINTABLE_HEIGHT_PX = 1084;
            const headerHeight = el.previousElementSibling?.offsetHeight || 0;
            const availableHeight = Math.max(200, A4_PRINTABLE_HEIGHT_PX - headerHeight - 16);
            const childMaxHeight = Math.max(
                0,
                ...Array.from(el.children).map((child) => Math.max(child.scrollHeight, child.offsetHeight))
            );
            const contentHeight = Math.max(el.scrollHeight, el.offsetHeight, childMaxHeight);
            const scale = contentHeight > availableHeight ? availableHeight / contentHeight : 1;
            el.style.zoom = scale;
            el.getBoundingClientRect();
        };
        const resetPrintLayout = () => {
            const el = document.getElementById('print-area');
            if (el && el.style.zoom !== '') {
                el.style.zoom = '';
                const originalDisplay = el.style.display;
                el.style.display = 'none';
                el.getBoundingClientRect();
                el.style.display = originalDisplay;
            }
        };
        const handlePrintMediaChange = (mql) => {
            if (mql.matches) {
                handleBeforePrint();
            } else {
                resetPrintLayout();
            }
        };
        let printMediaQuery = null;

        const tourSteps = [
            {
                selector: null,
                title: 'Welcome to TY Seating Chart',
                body: 'Arrange classroom seats right in your browser. All data stays locally on your device and works offline.'
            },
            {
                selector: '[data-tour="grid-size"]',
                inNavbar: true,
                title: 'Set Columns & Rows',
                body: 'Adjust the number of columns and rows here to match your classroom layout.'
            },
            {
                selector: '[data-tour="class-title"]',
                title: 'Manage Multiple Classes',
                body: 'Click the title to switch classes, rename the current class, or enter a new name to create a new class.'
            },
            {
                selector: '[data-tour="namelist"]',
                title: 'Edit & Drag Student Roster',
                body: 'Click any name or number cell to type or paste a student list, then drag students directly onto seats.'
            },
            {
                selector: '[data-tour="seats"]',
                title: 'Swap Seats & Color Mark',
                body: 'Drag seats to swap positions, or pick a color from the palette above and click seats to highlight them.'
            },
            {
                selector: '[data-tour="methods"]',
                inNavbar: true,
                title: 'Randomize, Backup & Share',
                body: 'Open Methods to randomize seats, export/import JSON backups, print, or generate a share link and QR code.'
            }
        ];
        const tourActive = ref(false);
        const tourStepIndex = ref(0);
        const tourHasTarget = ref(false);
        const tourSpotlightStyle = ref({});
        const tourTooltipStyle = ref({});
        const currentTourStep = computed(() => tourSteps[tourStepIndex.value] || tourSteps[0]);

        const updateTourPosition = () => {
            if (!tourActive.value) return;
            const step = currentTourStep.value;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const cardW = Math.min(340, vw - 24);
            const el = step.selector ? document.querySelector(step.selector) : null;
            const rect = el ? el.getBoundingClientRect() : null;

            if (rect && rect.width > 0 && rect.height > 0) {
                tourHasTarget.value = true;
                const pad = 6;
                const spotTop = Math.max(4, rect.top - pad);
                const spotLeft = Math.max(4, rect.left - pad);
                const spotW = Math.min(vw - spotLeft - 4, rect.width + pad * 2);
                const spotH = Math.min(vh - spotTop - 4, rect.height + pad * 2);
                tourSpotlightStyle.value = {
                    top: `${spotTop}px`,
                    left: `${spotLeft}px`,
                    width: `${spotW}px`,
                    height: `${spotH}px`
                };

                const estH = 195;
                let top = rect.bottom + 14;
                if (top + estH > vh - 12) {
                    top = rect.top - estH - 14;
                }
                if (top < 12) {
                    top = Math.max(12, Math.min(vh - estH - 12, (vh - estH) / 2));
                }
                const left = Math.max(12, Math.min(vw - cardW - 12, rect.left + rect.width / 2 - cardW / 2));
                tourTooltipStyle.value = {
                    top: `${top}px`,
                    left: `${left}px`,
                    width: `${cardW}px`
                };
            } else {
                tourHasTarget.value = false;
                tourSpotlightStyle.value = {};
                tourTooltipStyle.value = {
                    top: '50%',
                    left: '50%',
                    width: `${cardW}px`,
                    transform: 'translate(-50%, -50%)'
                };
            }
        };

        const goToTourStep = async (index) => {
            tourStepIndex.value = index;
            const step = tourSteps[index];
            if (step?.inNavbar && !refs.toggleNavbar.value && window.innerWidth < 992) {
                refs.toggleNavbar.value = true;
            }
            await nextTick();
            if (step?.selector) {
                const el = document.querySelector(step.selector);
                if (el && typeof el.scrollIntoView === 'function') {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
                }
            }
            updateTourPosition();
            setTimeout(updateTourPosition, 260);
        };

        const handleTourKeydown = (event) => {
            if (!tourActive.value) return;
            if (event.key === 'Escape') {
                endTour();
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                nextTourStep();
            } else if (event.key === 'ArrowLeft' && tourStepIndex.value > 0) {
                event.preventDefault();
                prevTourStep();
            }
        };

        const startTour = () => {
            tourActive.value = true;
            window.addEventListener('resize', updateTourPosition);
            window.addEventListener('scroll', updateTourPosition, true);
            window.addEventListener('keydown', handleTourKeydown);
            goToTourStep(0);
        };

        const endTour = () => {
            tourActive.value = false;
            window.removeEventListener('resize', updateTourPosition);
            window.removeEventListener('scroll', updateTourPosition, true);
            window.removeEventListener('keydown', handleTourKeydown);
        };

        const nextTourStep = () => {
            if (tourStepIndex.value < tourSteps.length - 1) {
                goToTourStep(tourStepIndex.value + 1);
            } else {
                endTour();
            }
        };

        const prevTourStep = () => {
            if (tourStepIndex.value > 0) {
                goToTourStep(tourStepIndex.value - 1);
            }
        };

        const initialToday = new Date().toLocaleDateString();
        const hideJsdelivrBadge = ref(false);
        const showGroupModal = ref(false);
        const groupSize = ref(4);
        const groupMode = ref('block');
        const groupSkipEmpty = ref(true);
        const groupMergeSingle = ref(true);

        function openGroupModal() {
            refs.toggleSubmenu.value = false;
            showGroupModal.value = true;
        }

        function closeGroupModal() {
            showGroupModal.value = false;
        }

        function clusterAdjacentSeats(activeCoords, size, cols = 0, rows = 0) {
            const unassigned = new Map();
            for (const p of activeCoords) {
                unassigned.set(`${p.x},${p.y}`, p);
            }
            const groups = [];

            if (size === 3 && cols > 0 && rows > 0) {
                const tryTake = (coords) => {
                    const items = [];
                    for (const [x, y] of coords) {
                        const p = unassigned.get(`${x},${y}`);
                        if (!p) return false;
                        items.push(p);
                    }
                    for (const [x, y] of coords) {
                        unassigned.delete(`${x},${y}`);
                    }
                    groups.push(items);
                    return true;
                };

                for (let by = 0; by + 1 < rows; by += 2) {
                    for (let bx = 0; bx + 2 < cols; bx += 3) {
                        tryTake([
                            [bx, by],
                            [bx + 1, by],
                            [bx, by + 1]
                        ]);
                        tryTake([
                            [bx + 2, by],
                            [bx + 1, by + 1],
                            [bx + 2, by + 1]
                        ]);
                    }
                }
                for (let by = 0; by + 2 < rows; by += 3) {
                    for (let bx = 0; bx + 1 < cols; bx++) {
                        if (
                            unassigned.has(`${bx},${by}`) &&
                            unassigned.has(`${bx + 1},${by}`) &&
                            unassigned.has(`${bx},${by + 1}`) &&
                            unassigned.has(`${bx + 1},${by + 1}`) &&
                            unassigned.has(`${bx},${by + 2}`) &&
                            unassigned.has(`${bx + 1},${by + 2}`)
                        ) {
                            tryTake([
                                [bx, by],
                                [bx + 1, by],
                                [bx, by + 1]
                            ]);
                            tryTake([
                                [bx + 1, by + 1],
                                [bx, by + 2],
                                [bx + 1, by + 2]
                            ]);
                        }
                    }
                }
            }

            const dirs = [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1]
            ];
            const degree = (p) =>
                dirs.reduce((count, [dx, dy]) => count + (unassigned.has(`${p.x + dx},${p.y + dy}`) ? 1 : 0), 0);

            while (unassigned.size > 0) {
                let seed = null;
                let seedScore = Infinity;
                for (const p of unassigned.values()) {
                    const d = degree(p);
                    const score = (d <= 1 ? 0 : d === 2 ? 1 : 2) * 10000 + p.y * 100 + p.x;
                    if (score < seedScore) {
                        seedScore = score;
                        seed = p;
                    }
                }
                const group = [seed];
                unassigned.delete(`${seed.x},${seed.y}`);

                while (group.length < size && unassigned.size > 0) {
                    const adjacent = new Map();
                    for (const m of group) {
                        for (const [dx, dy] of dirs) {
                            const key = `${m.x + dx},${m.y + dy}`;
                            if (unassigned.has(key)) {
                                adjacent.set(key, unassigned.get(key));
                            }
                        }
                    }
                    const candidates = adjacent.size > 0 ? [...adjacent.values()] : [...unassigned.values()];
                    let best = null;
                    let bestScore = Infinity;
                    for (const c of candidates) {
                        let sumDist2 = 0;
                        for (const m of group) {
                            const dx = c.x - m.x;
                            const dy = c.y - m.y;
                            sumDist2 += dx * dx + dy * dy;
                        }
                        const score = sumDist2 * 1000 + degree(c) * 150 + c.y * 0.1 + c.x * 0.01;
                        if (score < bestScore) {
                            bestScore = score;
                            best = c;
                        }
                    }
                    group.push(best);
                    unassigned.delete(`${best.x},${best.y}`);
                }
                groups.push(group);
            }
            return groups;
        }

        function assignGroupColors(groups, cols) {
            const totalPalette = 47;
            const groupCount = groups.length;
            if (groupCount === 0) return [];

            const seatToGroup = new Map();
            groups.forEach((members, gIdx) => {
                members.forEach((p) => seatToGroup.set(`${p.x},${p.y}`, gIdx));
            });

            const dirs = [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1]
            ];
            const neighbors = groups.map((members, gIdx) => {
                const adj = new Set();
                for (const p of members) {
                    for (const [dx, dy] of dirs) {
                        const nIdx = seatToGroup.get(`${p.x + dx},${p.y + dy}`);
                        if (nIdx !== undefined && nIdx !== gIdx) adj.add(nIdx);
                    }
                }
                return adj;
            });

            const usable = Math.min(groupCount, totalPalette);
            const pool = [];
            for (let k = 0; k < usable; k++) {
                pool.push(Math.floor((k * totalPalette) / usable) + 1);
            }

            const hueDist = (a, b) => {
                const diff = Math.abs(a - b);
                return Math.min(diff, totalPalette - diff);
            };

            const assigned = new Array(groupCount).fill(0);
            const usedColors = new Set();

            for (let gIdx = 0; gIdx < groupCount; gIdx++) {
                const neighborColors = [...neighbors[gIdx]].map((n) => assigned[n]).filter(Boolean);
                const candidates = usedColors.size < pool.length ? pool.filter((c) => !usedColors.has(c)) : pool;

                let bestColor = candidates[0] || 1;
                if (neighborColors.length > 0) {
                    let bestMinDist = -1;
                    for (const c of candidates) {
                        const minDist = Math.min(...neighborColors.map((nc) => hueDist(c, nc)));
                        if (minDist > bestMinDist) {
                            bestMinDist = minDist;
                            bestColor = c;
                        }
                    }
                }
                assigned[gIdx] = bestColor;
                usedColors.add(bestColor);
            }
            return assigned;
        }

        function applyGrouping() {
            const cols = Math.max(1, Number(storeRefs.totalX.value) || 1);
            const rows = Math.max(1, Number(storeRefs.totalY.value) || 1);
            const size = Math.max(2, Math.min(cols * rows, Math.floor(Number(groupSize.value) || 2)));
            groupSize.value = size;

            const totalSeats = cols * rows;
            const occupiedSet = new Set();
            for (let i = 0; i < totalSeats; i++) {
                if (storeRefs.posdata[i]?.innerText?.trim()) {
                    occupiedSet.add(i);
                }
            }
            const filterOccupied = groupSkipEmpty.value && occupiedSet.size > 0;
            const isActive = (idx) => !filterOccupied || occupiedSet.has(idx);

            let groups = [];
            if (groupMode.value === 'block') {
                const activeCoords = [];
                for (let y = 1; y <= rows; y++) {
                    for (let x = 1; x <= cols; x++) {
                        const idx = indexPos(x, y);
                        if (isActive(idx)) {
                            activeCoords.push({ x: x - 1, y: y - 1, idx });
                        }
                    }
                }
                groups = clusterAdjacentSeats(activeCoords, size, cols, rows);
            } else {
                const ordered = [];
                if (groupMode.value === 'row') {
                    const snake = cols % size !== 0;
                    for (let y = 1; y <= rows; y++) {
                        const reverse = snake && y % 2 === 0;
                        for (let step = 0; step < cols; step++) {
                            const x = reverse ? cols - step : step + 1;
                            const idx = indexPos(x, y);
                            if (isActive(idx)) ordered.push({ x: x - 1, y: y - 1, idx });
                        }
                    }
                } else {
                    const snake = rows % size !== 0;
                    for (let x = 1; x <= cols; x++) {
                        const reverse = snake && x % 2 === 0;
                        for (let step = 0; step < rows; step++) {
                            const y = reverse ? rows - step : step + 1;
                            const idx = indexPos(x, y);
                            if (isActive(idx)) ordered.push({ x: x - 1, y: y - 1, idx });
                        }
                    }
                }
                for (let i = 0; i < ordered.length; i += size) {
                    groups.push(ordered.slice(i, i + size));
                }
            }

            if (groupMergeSingle.value && groups.length >= 2) {
                for (let i = groups.length - 1; i >= 0; i--) {
                    if (groups[i].length === 1 && groups.length >= 2) {
                        const lone = groups[i][0];
                        let bestIdx = -1;
                        let bestScore = Infinity;
                        for (let j = 0; j < groups.length; j++) {
                            if (j === i) continue;
                            let minDist2 = Infinity;
                            for (const m of groups[j]) {
                                const dx = m.x - lone.x;
                                const dy = m.y - lone.y;
                                const d2 = dx * dx + dy * dy;
                                if (d2 < minDist2) minDist2 = d2;
                            }
                            const score = minDist2 * 100 + groups[j].length;
                            if (score < bestScore) {
                                bestScore = score;
                                bestIdx = j;
                            }
                        }
                        if (bestIdx >= 0) {
                            groups[bestIdx].push(lone);
                            groups.splice(i, 1);
                        }
                    }
                }
            }

            const palette = assignGroupColors(groups, cols);
            const nextColors = new Array(totalSeats).fill(0);
            groups.forEach((members, gIdx) => {
                const colorVal = palette[gIdx] || 1;
                members.forEach((p) => {
                    nextColors[p.idx] = colorVal;
                });
            });

            storeRefs.colors.value = nextColors;
            store();
            showGroupModal.value = false;
        }

        const MAX_HISTORY = 50;
        const historyStack = ref([]);
        const historyIndex = ref(-1);
        let isRestoringHistory = false;

        const canUndo = computed(() => historyIndex.value > 0);
        const canRedo = computed(() => historyIndex.value >= 0 && historyIndex.value < historyStack.value.length - 1);

        function resetHistory(snapshot = jsondata) {
            historyStack.value = [snapshot || null];
            historyIndex.value = 0;
        }

        function pushHistory(snapshot) {
            if (isRestoringHistory) return;
            const current = historyStack.value[historyIndex.value];
            if (current === snapshot) return;
            const nextStack = historyStack.value.slice(0, historyIndex.value + 1);
            nextStack.push(snapshot);
            if (nextStack.length > MAX_HISTORY) {
                nextStack.shift();
            }
            historyStack.value = nextStack;
            historyIndex.value = nextStack.length - 1;
        }

        async function restoreHistoryAt(targetIndex) {
            if (isRestoringHistory) return;
            if (targetIndex < 0 || targetIndex >= historyStack.value.length) return;
            isRestoringHistory = true;
            try {
                historyIndex.value = targetIndex;
                const snapshot = historyStack.value[targetIndex];
                const className = refs.currentClass.value;
                await resetClassFields();
                if (snapshot) {
                    parseRawData(snapshot);
                    await applyLoadedData();
                    localStorage.setItem(getClassDataKey(className), snapshot);
                    localStorage.setItem(CURRENT_CLASS_KEY, className);
                    if (!refs.classList.value.includes(className)) {
                        saveClassList([...refs.classList.value, className]);
                    }
                    refs.storeData.value = 1;
                } else {
                    jsondata = null;
                    dkeys = null;
                    localStorage.removeItem(getClassDataKey(className));
                    refs.storeData.value = 0;
                    await loadClassPhotos(className);
                }
            } finally {
                isRestoringHistory = false;
            }
        }

        async function undo() {
            if (!canUndo.value) return;
            await restoreHistoryAt(historyIndex.value - 1);
        }

        async function redo() {
            if (!canRedo.value) return;
            await restoreHistoryAt(historyIndex.value + 1);
        }

        function handleHistoryKeydown(event) {
            if (event.key === 'Escape' && showFontRange.value) {
                keepFontRangeOpen();
                showFontRange.value = false;
                return;
            }
            if (showGroupModal.value) {
                if (event.key === 'Escape') {
                    closeGroupModal();
                }
                return;
            }
            if (tourActive.value) return;
            if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
            const target = event.target;
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.tagName === 'SELECT' ||
                    target.isContentEditable)
            ) {
                return;
            }
            const key = event.key.toLowerCase();
            if (key === 'z' && !event.shiftKey) {
                if (canUndo.value) {
                    event.preventDefault();
                    undo();
                }
            } else if ((key === 'z' && event.shiftKey) || (key === 'y' && !event.shiftKey)) {
                if (canRedo.value) {
                    event.preventDefault();
                    redo();
                }
            }
        }

        onMounted(async () => {
            await migrateLegacyStorage();
            await loadData();

            if (!dkeys && currentLanguage.value == 'en') {
                refs.showVertical.value = false;
            }

            await applyLoadedData();
            resetHistory();

            if (!dkeys) {
                startTour();
            }

            if ('speechSynthesis' in globalThis) {
                speechSynthesis.speak(new SpeechSynthesisUtterance(''));
            }

            document.body.addEventListener('dragover', handleBodyDragOver);
            document.body.addEventListener('drop', handleBodyDrop);
            globalThis.addEventListener('paste', handleGlobalPaste);
            document.addEventListener('click', handleFontRangeOutsideClick);
            window.addEventListener('keydown', handleHistoryKeydown);
            window.addEventListener('beforeprint', handleBeforePrint);
            window.addEventListener('afterprint', resetPrintLayout);
            if (window.matchMedia) {
                printMediaQuery = window.matchMedia('print');
                printMediaQuery.addEventListener('change', handlePrintMediaChange);
            }
        });

        onUnmounted(() => {
            document.body.removeEventListener('dragover', handleBodyDragOver);
            document.body.removeEventListener('drop', handleBodyDrop);
            globalThis.removeEventListener('paste', handleGlobalPaste);
            document.removeEventListener('click', handleFontRangeOutsideClick);
            window.removeEventListener('keydown', handleHistoryKeydown);
            window.removeEventListener('beforeprint', handleBeforePrint);
            window.removeEventListener('afterprint', resetPrintLayout);
            window.removeEventListener('resize', updateTourPosition);
            window.removeEventListener('scroll', updateTourPosition, true);
            window.removeEventListener('keydown', handleTourKeydown);
            if (printMediaQuery) {
                printMediaQuery.removeEventListener('change', handlePrintMediaChange);
            }
        });

        const appBuildDateTooltip = computed(() => {
            if (!appBuildDate) return '';
            const d = new Date(appBuildDate);
            if (isNaN(d.getTime())) return appBuildDate;
            const p = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
        });

        const appBuildRelativeTime = computed(() => {
            if (!appBuildDate) return '';
            const d = new Date(appBuildDate);
            if (isNaN(d.getTime())) return appBuildDate;
            const lang = currentLanguage.value || 'en';
            let rtf;
            try {
                rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' });
            } catch {
                rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' });
            }
            const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
            if (diffSec < 60) return rtf.format(0, 'second');
            const diffMin = Math.floor(diffSec / 60);
            if (diffMin < 60) return rtf.format(-diffMin, 'minute');
            const diffHour = Math.floor(diffMin / 60);
            if (diffHour < 24) return rtf.format(-diffHour, 'hour');
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
            const diffDays = Math.max(1, Math.round((today - target) / 86400000));
            if (diffDays < 14) return rtf.format(-diffDays, 'day');
            if (diffDays < 30) return rtf.format(-Math.round(diffDays / 7), 'week');
            if (diffDays < 365) {
                const months = Math.round(diffDays / 30);
                if (months < 12) return rtf.format(-months, 'month');
            }
            return rtf.format(-Math.round(diffDays / 365), 'year');
        });

        return {
            ...storeRefs,
            ...refs,
            goHome,
            toggleNavBarCtl,
            triggerUpload,
            onTitleFocus,
            onTitleBlur,
            onTitleChange,
            switchClass,
            startEdit,
            endEdit,
            editKeydown,
            editPaste,
            store,
            clearStore,
            clearPhotos,
            clearColors,
            download,
            randomPos,
            resetPos,
            shareData,
            uploadfileChange,
            updateDisplay,
            showPos,
            dragStart,
            drop,
            toggleColor,
            currentFontSize,
            isDefaultFontSize,
            resetFontSize,
            showFontRange,
            fontControlEl,
            openFontRange,
            keepFontRangeOpen,
            startHideFontRange,
            hasValidColors,
            nameBtnCtlChange,
            binGo,
            IDBHelper,
            tipPhoto,
            doSpeak,
            setTitle,
            indexPos,
            print,
            backgroundColor,
            startHideOptionMenu,
            keepMenuOptionOpen,
            appVersion,
            appBuildDateTooltip,
            appBuildRelativeTime,
            currentYear: new Date().getFullYear(),
            tourActive,
            tourStepIndex,
            tourSteps,
            tourHasTarget,
            tourSpotlightStyle,
            tourTooltipStyle,
            currentTourStep,
            startTour,
            endTour,
            nextTourStep,
            prevTourStep,
            canUndo,
            canRedo,
            undo,
            redo,
            initialToday,
            hideJsdelivrBadge,
            showGroupModal,
            groupSize,
            groupMode,
            groupSkipEmpty,
            groupMergeSingle,
            openGroupModal,
            closeGroupModal,
            applyGrouping
        };
    }
};
</script>
