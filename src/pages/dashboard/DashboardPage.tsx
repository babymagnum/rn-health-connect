import {
    Dimensions,
    Image,
    Platform,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';
import { sync, syncIos } from '../../utils/services/hc-services';

import CustomError from '../../component/CustomError';
import EventLoading from './component/EventLoading';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../type';
import UserInfoLoading from './component/UserInfoLoading';
import { formatDate } from '../../utils/utils';
import useDashboard from './useDashboard';

interface DashboardProps
    extends NativeStackScreenProps<RootStackParamList, 'Dashboard'> {}

export default function DashboardPage({ navigation }: DashboardProps) {
    const { lastSync, nik, email, name, eventQuery: event } = useDashboard();
    const { fontScale } = useWindowDimensions();
    const screen = Dimensions.get('screen');

    return (
        <View
            style={{
                backgroundColor: '#fff',
                flex: 1,
                position: 'relative',
            }}
        >
            {/* background */}
            <Image
                source={require('../../../assets/icons/dashboard-top.png')}
                resizeMode='contain'
                style={{
                    width: screen.width,
                    height: screen.height * 0.19,
                    position: 'relative',
                    resizeMode: 'stretch',
                    zIndex: 0,
                }}
            />

            {/* content */}
            <SafeAreaView
                style={{
                    position: 'absolute',
                    width: screen.width,
                    height: screen.height,
                    zIndex: 10,
                }}
            >
                <View
                    style={{
                        flexDirection: 'column',
                        flex: 1,
                    }}
                >
                    {/* top content */}
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'flex-start',
                            paddingHorizontal: 16,
                        }}
                    >
                        {event.isLoading ? (
                            <UserInfoLoading />
                        ) : (
                            <View
                                style={{
                                    flexDirection: 'column',
                                    flex: 1,
                                }}
                            >
                                <Text
                                    style={{
                                        fontFamily: 'Nunito700',
                                        fontSize: 24 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    Hallo {name ?? 'Anonymous'}!
                                </Text>
                                <Text
                                    style={{
                                        fontFamily: 'Nunito400',
                                        fontSize: 14 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    {email}
                                </Text>
                                <Text
                                    style={{
                                        fontFamily: 'Nunito400',
                                        fontSize: 14 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    {nik}
                                </Text>
                            </View>
                        )}

                        <TouchableOpacity
                            onPress={() => navigation.navigate('Setting')}
                        >
                            <Image
                                source={require('../../../assets/icons/gear.png')}
                                style={{ width: 20, height: 20, marginTop: 8 }}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* mid content */}
                    <View
                        style={{
                            flex: 1,
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Image
                            source={require('../../../assets/icons/bro.png')}
                            resizeMode='contain'
                            style={{
                                width: screen.width * 0.75,
                                height: screen.height * 0.35,
                            }}
                        />

                        {event.isLoading && <EventLoading />}

                        {event.isError && (
                            <CustomError
                                onRetry={() => event.refetch()}
                                style={{ marginTop: 12 }}
                            />
                        )}

                        {event.data && (
                            <View
                                style={{
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    width: screen.width,
                                    marginTop: 12,
                                }}
                            >
                                <Text
                                    style={{
                                        fontFamily: 'Nunito700',
                                        fontSize: 20 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    {event.data?.event?.eventname ?? '-'}
                                </Text>

                                <Text
                                    style={{
                                        fontFamily: 'Nunito400',
                                        fontSize: 14 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    {formatDate(
                                        event.data?.event?.startdate ?? ''
                                    )}{' '}
                                    -{' '}
                                    {formatDate(
                                        event.data?.event?.enddate ?? ''
                                    )}
                                </Text>

                                <Image
                                    source={require('../../../assets/icons/material-symbols_crown.png')}
                                    style={{
                                        width: screen.width * 0.15,
                                        height: screen.width * 0.12,
                                        marginTop: 20,
                                    }}
                                />

                                <Text
                                    style={{
                                        fontFamily: 'Nunito700',
                                        fontSize: 40 * fontScale,
                                        color: '#263238',
                                    }}
                                >
                                    {`${event.data?.info?.rank ?? 0}`}/
                                    {`${event.data?.info?.totalmember ?? 0}`}
                                </Text>
                                <Text
                                    style={{
                                        fontFamily: 'Nunito300',
                                        fontSize: 14 * fontScale,
                                        color: '#263238',
                                        marginTop: -6,
                                    }}
                                >
                                    Participants
                                </Text>
                            </View>
                        )}
                    </View>

                    <View
                        style={{
                            flexDirection: 'column',
                            paddingHorizontal: 16,
                            marginBottom: 16,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 14 * fontScale,
                                fontFamily: 'Nunito200',
                                color: '#263238',
                                textAlign: 'center',
                            }}
                        >
                            Last updated data at {lastSync}
                        </Text>

                        <TouchableOpacity
                            onPress={async () => {
                                if (Platform.OS === 'android') {
                                    sync();
                                }

                                if (Platform.OS === 'ios') {
                                    syncIos();
                                }
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: 'row',
                                    height: 50,
                                    marginTop: 6,
                                    paddingHorizontal: 16,
                                    width: '100%',
                                    backgroundColor: '#64AE67',
                                    borderRadius: 6,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: 18,
                                        color: '#fff',
                                        textAlign: 'center',
                                        fontFamily: 'Nunito700',
                                    }}
                                >
                                    Sync Now
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
}
