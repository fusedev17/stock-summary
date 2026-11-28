<script setup lang="ts">
type SelectVariant = 'field' | 'compact'

interface SelectOption {
  value: string
  label: string
}

const props = withDefaults(defineProps<{
  label: string
  options: SelectOption[]
  /** Label of the empty option; omit to force a choice */
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  /** field = labelled underline input in forms, compact = inline label for toolbars */
  variant?: SelectVariant
}>(), { placeholder: undefined, clearable: true, disabled: false, variant: 'field' })
const model = defineModel<string>({ required: true })

const MENU_GAP_PX = 8
const MENU_MAX_HEIGHT_PX = 320
const MENU_MIN_WIDTH_PX = 112
const TYPEAHEAD_RESET_MS = 500

const triggerId = useId()
const labelId = useId()
const listboxId = useId()

const triggerRef = useTemplateRef('trigger')
const listboxRef = useTemplateRef('listbox')

const isOpen = ref(false)
const activeIndex = ref(-1)
const menuStyle = ref<Record<string, string>>({})

/** The placeholder is a real, selectable option ("ทั้งหมด") so it can show the check mark. */
const allOptions = computed<SelectOption[]>(() =>
  props.placeholder === undefined ? props.options : [{ value: '', label: props.placeholder }, ...props.options],
)
const selectedIndex = computed(() => allOptions.value.findIndex(option => option.value === model.value))
const selectedLabel = computed(() => allOptions.value[selectedIndex.value]?.label ?? '')
const showClear = computed(() => props.clearable && props.placeholder !== undefined && model.value !== '' && !props.disabled)

function optionId(index: number) {
  return `${listboxId}-${index}`
}

// The menu is teleported to <body> with position: fixed so it isn't clipped by
// overflow containers (e.g. the scrolling table). Opens upward when there's no room below.
function positionMenu() {
  const trigger = triggerRef.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom - MENU_GAP_PX
  const spaceAbove = rect.top - MENU_GAP_PX
  const opensUp = spaceBelow < Math.min(MENU_MAX_HEIGHT_PX, listboxRef.value?.scrollHeight ?? MENU_MAX_HEIGHT_PX) && spaceAbove > spaceBelow
  const maxHeight = Math.min(MENU_MAX_HEIGHT_PX, opensUp ? spaceAbove : spaceBelow)
  menuStyle.value = {
    left: `${rect.left}px`,
    width: `${Math.max(rect.width, MENU_MIN_WIDTH_PX)}px`,
    maxHeight: `${maxHeight}px`,
    ...(opensUp
      ? { bottom: `${window.innerHeight - rect.top + MENU_GAP_PX}px` }
      : { top: `${rect.bottom + MENU_GAP_PX}px` }),
  }
}

function scrollActiveIntoView() {
  nextTick(() => document.getElementById(optionId(activeIndex.value))?.scrollIntoView({ block: 'nearest' }))
}

async function open() {
  if (props.disabled || isOpen.value) return
  triggerRef.value?.focus()
  activeIndex.value = Math.max(selectedIndex.value, 0)
  isOpen.value = true
  await nextTick()
  positionMenu()
  scrollActiveIntoView()
}

// The trigger closes the menu on blur. The listbox uses @mousedown.prevent so clicking
// an option doesn't blur the trigger and close the menu before the click lands.
function close() {
  isOpen.value = false
}

function toggle() {
  if (isOpen.value) close()
  else open()
}

function select(index: number) {
  const option = allOptions.value[index]
  if (option) model.value = option.value
  close()
}

function moveActive(index: number) {
  activeIndex.value = Math.min(Math.max(index, 0), allOptions.value.length - 1)
  scrollActiveIntoView()
}

let typeahead = ''
let typeaheadTimer: ReturnType<typeof setTimeout> | undefined

/** Jump to the next option whose label starts with what was just typed. */
function handleTypeahead(character: string) {
  clearTimeout(typeaheadTimer)
  typeahead += character.toLowerCase()
  typeaheadTimer = setTimeout(() => (typeahead = ''), TYPEAHEAD_RESET_MS)
  const start = typeahead.length === 1 ? activeIndex.value + 1 : activeIndex.value
  const count = allOptions.value.length
  for (let offset = 0; offset < count; offset++) {
    const index = (start + offset) % count
    if (allOptions.value[index]!.label.toLowerCase().startsWith(typeahead)) {
      if (!isOpen.value) open()
      moveActive(index)
      return
    }
  }
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (!isOpen.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      open()
    }
    else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      handleTypeahead(event.key)
    }
    return
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      moveActive(activeIndex.value + 1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveActive(activeIndex.value - 1)
      break
    case 'Home':
      event.preventDefault()
      moveActive(0)
      break
    case 'End':
      event.preventDefault()
      moveActive(allOptions.value.length - 1)
      break
    case 'Enter':
    case ' ':
      event.preventDefault()
      select(activeIndex.value)
      break
    case 'Escape':
      event.preventDefault()
      close()
      break
    case 'Tab':
      close()
      break
    default:
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) handleTypeahead(event.key)
  }
}

watch(isOpen, (value) => {
  if (value) {
    window.addEventListener('scroll', positionMenu, true)
    window.addEventListener('resize', positionMenu)
  }
  else {
    window.removeEventListener('scroll', positionMenu, true)
    window.removeEventListener('resize', positionMenu)
  }
})

onBeforeUnmount(() => {
  close()
  clearTimeout(typeaheadTimer)
})

const triggerClass = {
  field: 'h-10 w-full border-b pe-14 ps-1 text-[15px] focus-visible:shadow-[0_1px_0_0_var(--color-primary-600)]',
  compact: 'h-9 rounded-ui pe-7 ps-2 font-semibold hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-primary-600/40 dark:hover:bg-zinc-800',
} satisfies Record<SelectVariant, string>
</script>

<template>
  <div class="flex min-w-0" :class="variant === 'field' ? 'flex-col gap-1' : 'items-center gap-2'">
    <label :id="labelId" :for="triggerId" :class="variant === 'field' ? 'text-sm font-medium text-zinc-600 dark:text-zinc-400' : ''">{{ label }}</label>
    <div class="relative flex min-w-0 items-center">
      <button
        :id="triggerId"
        ref="trigger"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        :aria-labelledby="labelId"
        :aria-controls="listboxId"
        :aria-expanded="isOpen"
        :aria-activedescendant="isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined"
        :disabled="disabled"
        class="block min-w-0 cursor-pointer truncate text-left text-zinc-900 transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:text-zinc-400 dark:text-zinc-100 dark:disabled:text-zinc-600"
        :class="[
          triggerClass[variant],
          variant === 'field' && (isOpen || (model && !disabled) ? 'border-primary-600' : 'border-zinc-300 focus:border-primary-600 dark:border-zinc-700'),
        ]"
        @click="toggle"
        @keydown="onTriggerKeydown"
        @blur="close"
      >
        {{ selectedLabel }}
      </button>
      <div class="pointer-events-none absolute inset-y-0 flex items-center gap-0.5" :class="variant === 'compact' ? 'end-1.5' : 'end-0'">
        <button
          v-if="showClear && variant === 'field'"
          type="button"
          class="pointer-events-auto rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600/40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          :aria-label="`ล้างค่า ${label}`"
          @click="model = ''"
        >
          <BaseIcon name="x" />
        </button>
        <span class="text-zinc-500" :class="[variant === 'field' && 'p-1', disabled && 'opacity-40']">
          <BaseIcon :name="isOpen ? 'chevron-up' : 'chevron-down'" />
        </span>
      </div>
    </div>

    <Teleport to="body">
      <ul
        v-if="isOpen"
        :id="listboxId"
        ref="listbox"
        role="listbox"
        :aria-labelledby="labelId"
        class="fixed z-50 overflow-y-auto rounded-ui border border-zinc-200 bg-white py-1 shadow-lg shadow-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/40"
        :style="menuStyle"
        @mousedown.prevent
      >
        <li
          v-for="(option, index) in allOptions"
          :id="optionId(index)"
          :key="option.value"
          role="option"
          :aria-selected="index === selectedIndex"
          class="flex min-h-10 cursor-pointer items-center gap-3 border-s-[3px] py-2 pe-4 ps-3 text-[15px]"
          :class="[
            index === selectedIndex
              ? 'border-primary-600 bg-primary-50 text-zinc-900 dark:bg-primary-950/60 dark:text-zinc-100'
              : 'border-transparent text-zinc-700 dark:text-zinc-300',
            index === activeIndex && index !== selectedIndex && 'bg-zinc-100 dark:bg-zinc-800',
            index === activeIndex && index === selectedIndex && 'bg-primary-100 dark:bg-primary-900/60',
          ]"
          @mouseenter="activeIndex = index"
          @click="select(index)"
        >
          <span class="flex w-5 shrink-0 justify-center text-primary-600 dark:text-primary-300">
            <BaseIcon v-if="index === selectedIndex" name="check" />
          </span>
          <span class="min-w-0 truncate">{{ option.label }}</span>
        </li>
      </ul>
    </Teleport>
  </div>
</template>
