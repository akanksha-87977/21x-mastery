import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useApp } from '../context/AppContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import Card from './common/Card';

const TaskBreakdown = ({ tasks = [], onTaskComplete }) => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const [completedTasks, setCompletedTasks] = useState([]);

  const handleTaskToggle = (taskId) => {
    const newCompleted = completedTasks.includes(taskId)
      ? completedTasks.filter(id => id !== taskId)
      : [...completedTasks, taskId];
    
    setCompletedTasks(newCompleted);
    onTaskComplete?.(newCompleted);
  };

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Today's Tasks
        </Text>
        <Text style={[styles.progress, { color: colors.textSecondary }]}>
          {completedTasks.length}/{tasks.length}
        </Text>
      </View>

      {tasks.map((task, index) => {
        const taskId = `task-${index}`;
        const isCompleted = completedTasks.includes(taskId);

        return (
          <TouchableOpacity
            key={taskId}
            onPress={() => handleTaskToggle(taskId)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.task,
                { borderColor: colors.border },
                isCompleted && { backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  { borderColor: colors.border },
                  isCompleted && { backgroundColor: colors.success, borderColor: colors.success },
                ]}
              >
                {isCompleted && <Text style={styles.checkmark}>✓</Text>}
              </View>
              
              <View style={styles.taskContent}>
                <Text
                  style={[
                    styles.taskText,
                    { color: colors.text },
                    isCompleted && styles.taskTextCompleted,
                  ]}
                >
                  {task.title || task}
                </Text>
                {task.estimatedTime && (
                  <Text style={[styles.estimatedTime, { color: colors.textTertiary }]}>
                    ~{task.estimatedTime} min
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      })}

      {tasks.length === 0 && (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No tasks for today
        </Text>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semiBold,
  },
  progress: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  taskContent: {
    flex: 1,
  },
  taskText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.lineHeights.normal * typography.sizes.base,
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  estimatedTime: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});

export default TaskBreakdown;