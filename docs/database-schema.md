cadangan render di App.js
```
import React from 'react';
import { View, Text } from 'react-native';

console.log('App.js rendered');

export default function App() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 20 }}>TEST APP — harus terlihat di browser</Text>
        </View>
    );
}
```