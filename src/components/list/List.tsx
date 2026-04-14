import React, {useCallback} from 'react';
import {RefreshControl, Dimensions} from 'react-native';
import styled from 'styled-components/native';

const width = Dimensions.get('window').width;

const StyledList = styled.FlatList`
  width: ${width - 32}px;
`;

const List = ({data, renderItem, refreshCall, refreshing}: any) => {
  const onRefresh = useCallback(() => {
    refreshCall();
  }, [refreshCall]);

  return (
    <StyledList
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      style={{width}}
      contentContainerStyle={{paddingBottom: 20}}
      data={data}
      keyExtractor={(item: any) => String(item.id)}
      renderItem={renderItem}
      horizontal={false}
    />
  );
};

export default List;
