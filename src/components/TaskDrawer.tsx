import { categoryDefaults } from '../domain/categories';
import { DragBubble, SetDropSlot } from './DragBubble';
import { randomUUID } from 'expo-crypto';
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Modal, PanResponder, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { conflicts, isDate } from '../domain/calendar';
import type { Snapshot } from '../domain/calendar';
import { deleteTasks, placeTask, scheduleTask, taskMinutes, toggleTask } from '../domain/tasks';
import type { Slot, Task } from '../domain/tasks';
import { timeMinutes } from '../domain/timeline';
import { useApp } from '../state/AppProvider';
import { dateHint, displayDate, parseDateInput } from '../utils/format';
import Icon from './Icon';
import { Button, IconButton, Notice, styles, useUI } from './ui';
import { TimeWheel } from './TimeWheel';
import type { TaskTarget } from './useEventDrag';

type Props = {
  canDrag: boolean;
  target: React.RefObject<TaskTarget | null>;
  date: string;
  dragging: (active: boolean) => void;
  close: (date?: string) => void;
};

export function TaskDrawer({ canDrag, target, date, dragging, close }: Props) {
  const { data, busy, update } = useApp();
  const { colors, preferences, t } = useUI();
  const fr = preferences.language === 'fr';
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('30');
  const [remove, setRemove] = useState<Task | 'done'>();
  const [failed, setFailed] = useState(false);
  const [plan, setPlan] = useState<{ task: Task; slot: Slot }>();
  const [dateText, setDateText] = useState('');
  const [moving, setMoving] = useState<Task>();
  const [hover, setHover] = useState<Slot>();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [slide] = useState(() => new Animated.Value(1));
  const setSlot = useContext(SetDropSlot);
  const serial = useRef(0);
  const tasks: Task[] = [...(data.backlog ?? []), ...data.events.filter(item => item.task)];
  const done = tasks.filter(task => task.task === 'done').length;

  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 210, useNativeDriver: false }).start();
  }, [slide]);

  async function save(change: (snapshot: Snapshot) => Snapshot, after?: () => void) {
    if (busy) return;
    setFailed(false);
    try { await update(change); after?.(); } catch { setFailed(true); }
  }
  function add() {
    const item = { id: randomUUID(), title: title.trim(), duration: Number(duration), task: 'todo' as const };
    void save(s => ({ ...s, backlog: [item, ...(s.backlog ?? [])] }), () => {
      setTitle(''); setDuration('30'); setAdding(false);
    });
  }
  function propose(task: Task, slot: Slot) {
    setDateText(displayDate(slot.date, preferences));
    setPlan({ task, slot });
  }
  function end() {
    serial.current++;
    setSlot(null); dragging(false); setMoving(undefined); setHover(undefined);
  }
  function locate(task: Task, x: number, y: number, drop: boolean) {
    if (!drop) setPosition({ x, y });
    const token = ++serial.current;
    if (!target.current) { if (drop) end(); return; }
    target.current(x, y, slot => {
      if (token !== serial.current) return;
      if (drop) {
        end();
        if (slot) propose(task, slot);
      } else {
        setHover(slot);
        setSlot(slot ? scheduleTask(task, slot, preferences) : null);
      }
    });
  }
  const field = [styles.field, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.surface }];
  const item = plan && scheduleTask(plan.task, plan.slot, preferences);
  const parsed = parseDateInput(dateText, preferences);
  const preview = moving && hover && scheduleTask(moving, hover, preferences);
  const heading = fr ? 'Mes tâches' : 'My tasks';
  const hide = () => { if (!busy) { end(); close(); } };
  return <Modal transparent onRequestClose={hide}>
    <View style={{ flex: 1, backgroundColor: moving ? 'transparent' : '#0008', alignItems: 'flex-end' }}>
      <Pressable accessibilityLabel={t('close')} onPress={hide} style={{ position: 'absolute', inset: 0 }} />
      <Animated.View style={{ width: '91%', maxWidth: 420, height: '100%', backgroundColor: colors.background,
        transform: [{ translateX: moving ? 500 : slide.interpolate({ inputRange: [0, 1], outputRange: [0, 500] }) }] }}>
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
            <IconButton icon="close" label={t('close')} onPress={hide} />
            <Text style={[styles.label, { flex: 1, color: colors.ink }]}>{heading} · {tasks.length - done}</Text>
            <IconButton icon="add" label={fr ? 'Ajouter une tâche' : 'Add task'} onPress={() => { setAdding(!adding); setPlan(undefined); setRemove(undefined); }} />
          </View>
          {failed && <Notice error>{t('saveError')}</Notice>}
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12, paddingBottom: 24 }}>
            {plan && item ? <>
              <Text style={[styles.label, { color: colors.ink }]}>{item.title}</Text>
              <Text style={{ color: colors.muted }}>{t('date')} · {dateHint(preferences)}</Text>
              <TextInput style={field} accessibilityLabel={t('date')} value={dateText} onChangeText={setDateText} maxLength={10} />
              {!isDate(parsed) && <Notice error>{t('invalidDate')}</Notice>}
              <View style={styles.row}>
                <TimeWheel label={t('start')} value={item.start} disabled={busy} onChange={time => setPlan({ ...plan, slot: { ...plan.slot, minutes: timeMinutes(time) } })} />
                <Text style={{ color: colors.ink }}>{t('end')} · {item.end}</Text>
              </View>
              {!!conflicts(data.events, { ...item, date: parsed }, item.id).length && <Notice error>{t('conflictBody')}</Notice>}
              <Button label={fr ? 'Planifier' : 'Schedule'} disabled={busy || !isDate(parsed)}
                onPress={() => void save(s => placeTask(s, { ...item, date: parsed }), () => close(parsed))} />
              <Button label={t('cancel')} secondary onPress={() => setPlan(undefined)} />
            </> : remove ? <>
              <Text style={[styles.label, { color: colors.ink }]}>{remove === 'done' ? (fr ? 'Supprimer les tâches cochées ?' : 'Delete completed tasks?') : remove.title}</Text>
              <Text style={{ color: colors.muted }}>{fr ? 'Les tâches concernées seront aussi retirées du calendrier.' : 'These tasks will also be removed from the calendar.'}</Text>
              <Button label={t('remove')} danger secondary disabled={busy} onPress={() => void save(s => deleteTasks(s, remove === 'done' ? undefined : remove.id), () => setRemove(undefined))} />
              <Button label={t('cancel')} secondary onPress={() => setRemove(undefined)} />
            </> : <>
              {adding && <View style={{ gap: 10 }}>
                <TextInput autoFocus accessibilityLabel={t('title')} style={field} value={title} onChangeText={setTitle} maxLength={200} placeholder={t('title')} placeholderTextColor={colors.muted} />
                <Text style={{ color: colors.muted }}>{fr ? 'Durée en minutes' : 'Duration in minutes'} · 1–1439</Text>
                <TextInput style={field} accessibilityLabel={fr ? 'Durée' : 'Duration'} value={duration} onChangeText={setDuration} keyboardType="number-pad" maxLength={4} />
                <Button label={fr ? 'Ajouter' : 'Add'} disabled={busy || !title.trim() || !/^\d+$/.test(duration) || +duration < 1 || +duration > 1439} onPress={add} />
              </View>}
              <Text style={[styles.small, { color: colors.muted }]}>{!canDrag ? (fr ? 'Touche le titre pour planifier.' : 'Tap a title to schedule.') : fr ? 'Glisse la poignée sur le calendrier ou touche le titre pour planifier.' : 'Drag a handle onto the calendar or tap a title to schedule.'}</Text>
              {!tasks.length && <Text style={{ color: colors.ink }}>{fr ? 'Aucune tâche' : 'No tasks'}</Text>}
              {tasks.map(task => <View key={task.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 8 }}>
                {canDrag && <TaskGrip id={task.id} disabled={busy} start={(x, y) => {
                  setPosition({ x, y }); Keyboard.dismiss(); setMoving(task); dragging(true);
                }} move={(x, y, drop) => locate(task, x, y, drop)} cancel={end} />}
                <Pressable accessibilityRole="checkbox" accessibilityLabel={task.title} aria-checked={task.task === 'done'}
                  disabled={busy} onPress={() => void save(s => toggleTask(s, task.id))} style={{ padding: 10 }}>
                  <View style={{ borderWidth: 2, borderRadius: 7, borderColor: colors.accent, width: 23, height: 23 }}>
                    {task.task === 'done' && <Icon name="check" size={19} color={colors.accent} />}
                  </View>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => propose(task, { date: 'date' in task ? task.date : date })} style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: colors.ink, fontWeight: '600', textDecorationLine: task.task === 'done' ? 'line-through' : 'none' }}>{task.title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{'date' in task ? displayDate(task.date, preferences) + ' · ' + (task.allDay ? t('allDay') : task.start) : taskMinutes(task) + ' min'}</Text>
                </Pressable>
                <IconButton icon="trash" label={t('remove') + ' ' + task.title} onPress={() => setRemove(task)} />
              </View>)}
              {!!done && <Pressable accessibilityRole="button" onPress={() => setRemove('done')} style={[styles.row, { paddingVertical: 14 }]}>
                <Icon name="trash" size={19} color={colors.danger} />
                <Text style={{ color: colors.danger }}>{fr ? 'Supprimer les tâches cochées' : 'Delete completed tasks'} ({done})</Text>
              </Pressable>}
            </>}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
      {moving && <DragBubble floating={!preview} {...position} title={moving.title} color={'color' in moving ? moving.color : categoryDefaults(preferences).color}
        label={preview ? displayDate(preview.date, preferences) + '  ' + preview.start + '–' + preview.end : taskMinutes(moving) + ' min'} />}
    </View>
  </Modal>;
}

function TaskGrip({ id, disabled, start, move, cancel }: {
  id: string; disabled: boolean; start: (x: number, y: number) => void;
  move: (x: number, y: number, drop: boolean) => void; cancel: () => void;
}) {
  const { colors } = useUI();
  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: e => start(e.nativeEvent.pageX, e.nativeEvent.pageY),
    onPanResponderMove: (_, gesture) => move(gesture.moveX, gesture.moveY, false),
    onPanResponderRelease: e => move(e.nativeEvent.pageX, e.nativeEvent.pageY, true),
    onPanResponderTerminationRequest: () => false,
    onPanResponderTerminate: cancel,
  });
  return <View {...responder.panHandlers} testID={'handle-' + id}
    style={{ width: 38, height: 54, alignItems: 'center', justifyContent: 'center', ...{ touchAction: 'none' } }}>
    <Icon name="grip" color={colors.muted} size={22} />
  </View>;
}
