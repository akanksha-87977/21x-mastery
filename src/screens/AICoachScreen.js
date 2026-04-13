import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { GiftedChat, Bubble, InputToolbar } from 'react-native-gifted-chat';
import { useApp } from '../context/AppContext';
import { useUserProgress } from '../context/UserProgressContext';
import { lightColors, darkColors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import aiService from '../services/aiService';

const AICoachScreen = () => {
  const { theme } = useApp();
  const colors = theme === 'light' ? lightColors : darkColors;
  
  const { currentJourney, getCurrentDay } = useUserProgress();
  
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Initial greeting
    setMessages([
      {
        _id: 1,
        text: `Hi! I'm your AI skill coach. I'm here to help you master ${currentJourney?.skill}. How can I assist you today?`,
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'AI Coach',
          avatar: '🤖',
        },
      },
    ]);
  }, []);

  const onSend = async (newMessages = []) => {
    const userMessage = newMessages[0];
    
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, newMessages)
    );

    // Show typing indicator
    setIsTyping(true);

    try {
      // Get AI response
      const context = {
        skill: currentJourney?.skill,
        currentDay: getCurrentDay(),
        goalOutcome: currentJourney?.goalOutcome,
      };

      const aiResponse = await aiService.getChatResponse(
        userMessage.text,
        context
      );

      // Detect motivation level
      const motivationLevel = aiService.detectMotivationLevel(userMessage.text);
      
      // Create AI message
      const aiMessage = {
        _id: Math.random().toString(),
        text: aiResponse,
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'AI Coach',
          avatar: '🤖',
        },
        quickReplies: motivationLevel < 3 ? {
          type: 'radio',
          values: [
            {
              title: 'I need encouragement',
              value: 'encouragement',
            },
            {
              title: 'Simplify my next task',
              value: 'simplify',
            },
            {
              title: 'Take a break day',
              value: 'break',
            },
          ],
        } : undefined,
      };

      setMessages(previousMessages =>
        GiftedChat.append(previousMessages, [aiMessage])
      );
    } catch (error) {
      console.error('AI chat error:', error);
      
      const errorMessage = {
        _id: Math.random().toString(),
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        createdAt: new Date(),
        user: {
          _id: 2,
          name: 'AI Coach',
          avatar: '🤖',
        },
      };

      setMessages(previousMessages =>
        GiftedChat.append(previousMessages, [errorMessage])
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickReply = (quickReply) => {
    const message = {
      _id: Math.random().toString(),
      text: quickReply[0].title,
      createdAt: new Date(),
      user: {
        _id: 1,
        name: 'You',
      },
    };

    onSend([message]);
  };

  const renderBubble = (props) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: colors.primary,
          },
          left: {
            backgroundColor: colors.surface,
          },
        }}
        textStyle={{
          right: {
            color: '#FFFFFF',
          },
          left: {
            color: colors.text,
          },
        }}
      />
    );
  };

  const renderInputToolbar = (props) => {
    return (
      <InputToolbar
        {...props}
        containerStyle={{
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingVertical: spacing.xs,
        }}
        primaryStyle={{
          alignItems: 'center',
        }}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          🤖 AI Skill Coach
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Your 24/7 learning companion
        </Text>
      </View>

      {/* Chat */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <GiftedChat
          messages={messages}
          onSend={messages => onSend(messages)}
          user={{
            _id: 1,
            name: 'You',
          }}
          renderBubble={renderBubble}
          renderInputToolbar={renderInputToolbar}
          isTyping={isTyping}
          onQuickReply={handleQuickReply}
          placeholder="Ask me anything..."
          alwaysShowSend
          scrollToBottom
          showUserAvatar={false}
        />
      </KeyboardAvoidingView>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <View style={[styles.suggestions, { backgroundColor: colors.surface }]}>
          <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>
            Try asking:
          </Text>
          <SuggestionChip
            text="How can I improve my practice?"
            onPress={() => onSend([{
              _id: Math.random().toString(),
              text: 'How can I improve my practice?',
              createdAt: new Date(),
              user: { _id: 1 },
            }])}
            colors={colors}
          />
          <SuggestionChip
            text="I'm feeling stuck, any tips?"
            onPress={() => onSend([{
              _id: Math.random().toString(),
              text: "I'm feeling stuck, any tips?",
              createdAt: new Date(),
              user: { _id: 1 },
            }])}
            colors={colors}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const SuggestionChip = ({ text, onPress, colors }) => (
  <Text
    style={[styles.suggestionChip, { color: colors.primary }]}
    onPress={onPress}
  >
    {text}
  </Text>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#DFE6E9',
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  headerSubtitle: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  chatContainer: {
    flex: 1,
  },
  suggestions: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#DFE6E9',
  },
  suggestionsTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.sm,
  },
  suggestionChip: {
    fontSize: typography.sizes.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
  },
});

export default AICoachScreen;