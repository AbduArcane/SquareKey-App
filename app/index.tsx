import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { getUser } from '../store/vault';

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    getUser().then(user => {
      if (user) router.replace('/vault');
      else router.replace('/auth');
    });
  }, []);
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
      <ActivityIndicator color="#999" />
    </View>
  );
}
